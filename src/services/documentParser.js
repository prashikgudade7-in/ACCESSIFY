import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

const MAX_PDF_SIZE_BYTES = 20 * 1024 * 1024;
const MAX_PDF_PAGES = 200;
const MAX_OCR_PAGES = 20;
const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024;

async function hasPdfSignature(file) {
  const header = new Uint8Array(await file.slice(0, 5).arrayBuffer());
  return header.length === 5 &&
    header[0] === 0x25 && header[1] === 0x50 &&
    header[2] === 0x44 && header[3] === 0x46 && header[4] === 0x2d;
}

function getVisionEndpoint() {
  return import.meta.env.VITE_VISION_API_URL?.trim() ||
    (typeof window !== 'undefined' && window.location.hostname.endsWith('.pages.dev')
      ? '/api/explain-image'
      : '');
}

async function detectTextOnCanvas(canvas) {
  if (typeof window === 'undefined' ||
      typeof window.TextDetector !== 'function' ||
      typeof createImageBitmap !== 'function') {
    return '';
  }
  let bitmap;
  try {
    bitmap = await createImageBitmap(canvas);
    const detector = new window.TextDetector();
    const blocks = await detector.detect(bitmap);
    return blocks
      .map((block) => typeof block.rawValue === 'string' ? block.rawValue.trim() : '')
      .filter(Boolean)
      .join('\n')
      .slice(0, 12000);
  } catch {
    return '';
  } finally {
    bitmap?.close();
  }
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      resolve(result.includes(',') ? result.split(',')[1] : result);
    };
    reader.onerror = () => reject(new Error('Could not prepare a PDF page for OCR.'));
    reader.readAsDataURL(blob);
  });
}

function canvasToJpeg(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Could not render a PDF page for OCR.'));
    }, 'image/jpeg', 0.82);
  });
}

async function recognizePageText(canvas, endpoint, pageNumber) {
  const blob = await canvasToJpeg(canvas);
  if (blob.size > MAX_IMAGE_SIZE_BYTES) {
    throw new Error(`Page ${pageNumber} is too large to send for OCR. Try a lower-resolution scan.`);
  }

  const imageBase64 = await blobToBase64(blob);
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 30000);
  let response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ imageBase64, mimeType: 'image/jpeg' }),
      signal: controller.signal,
    });
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error(`OCR timed out while processing PDF page ${pageNumber}.`);
    }
    throw new Error('Could not connect to the configured Vision AI service for OCR.');
  } finally {
    clearTimeout(timeoutId);
  }

  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error('The Vision AI OCR service returned an invalid response.');
  }

  if (response.status === 503 && data?.code === 'AI_BINDING_NOT_CONFIGURED') {
    throw new Error('Vision AI is not enabled for this deployment. PDF OCR cannot run until the service is configured.');
  }
  if (!response.ok) {
    throw new Error(data?.error || `OCR failed on PDF page ${pageNumber} (HTTP ${response.status}).`);
  }
  return typeof data.detectedText === 'string' ? data.detectedText.trim().slice(0, 12000) : '';
}

async function runScannedPdfOcr(pdf, pageNumbers, onProgress) {
  const endpoint = getVisionEndpoint();
  const localOcrAvailable = typeof window !== 'undefined' &&
    typeof window.TextDetector === 'function' && typeof createImageBitmap === 'function';
  if (!endpoint && !localOcrAvailable) {
    throw new Error('Scanned PDF OCR requires browser TextDetector support or a configured Vision AI endpoint. Your PDF has not been uploaded.');
  }
  if (pageNumbers.length > MAX_OCR_PAGES) {
    throw new Error(`This PDF has ${pageNumbers.length} scanned pages. OCR is limited to ${MAX_OCR_PAGES} pages per document.`);
  }

  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas rendering is unavailable in this browser.');

  const recognizedPages = [];
  let usedRemoteOcr = false;
  try {
    for (let index = 0; index < pageNumbers.length; index += 1) {
      const pageNumber = pageNumbers[index];
      const page = await pdf.getPage(pageNumber);
      try {
        const baseViewport = page.getViewport({ scale: 1 });
        const pixelLimitScale = Math.sqrt(6_000_000 / (baseViewport.width * baseViewport.height));
        const scale = Math.min(
          1.45,
          2500 / baseViewport.width,
          2500 / baseViewport.height,
          pixelLimitScale
        );
        const viewport = page.getViewport({ scale: Math.max(0.1, scale) });
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        await page.render({ canvasContext: context, viewport }).promise;
        let detectedText = await detectTextOnCanvas(canvas);
        let method = 'browser';
        if (!detectedText) {
          if (!endpoint) {
            throw new Error(`Browser OCR could not read scanned PDF page ${pageNumber}, and Vision AI is not configured.`);
          }
          detectedText = await recognizePageText(canvas, endpoint, pageNumber);
          method = 'vision-ai';
          usedRemoteOcr = true;
        }
        recognizedPages.push({ pageNumber, text: detectedText, method });
        onProgress?.({ current: index + 1, total: pageNumbers.length, pageNumber });
      } finally {
        page.cleanup();
      }
    }
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }

  return { pages: recognizedPages, usedRemoteOcr };
}

/**
 * Extract selectable PDF text locally. Remote OCR is opt-in and only sends
 * rendered pages that have no selectable text to the configured Vision AI API.
 */
export async function extractTextFromPdf(file, options = {}) {
  const { allowRemoteOcr = false, onProgress } = options;
  if (!file) throw new Error('No file provided.');
  if (file.size > MAX_PDF_SIZE_BYTES) {
    throw new Error('PDF is too large. Maximum supported size is 20 MB.');
  }
  if (!(await hasPdfSignature(file))) {
    throw new Error('The selected file does not contain a valid PDF signature.');
  }

  const loadingTask = pdfjsLib.getDocument({
    data: new Uint8Array(await file.arrayBuffer()),
    isEvalSupported: false,
    stopAtErrors: true,
  });

  let pdf;
  try {
    pdf = await loadingTask.promise;
    if (pdf.numPages < 1) throw new Error('The uploaded PDF has no pages.');
    if (pdf.numPages > MAX_PDF_PAGES) {
      throw new Error(`This PDF has ${pdf.numPages} pages. The current limit is ${MAX_PDF_PAGES} pages.`);
    }

    const pageTexts = [];
    const pagesNeedingOcr = [];
    let extractedCharacters = 0;
    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum += 1) {
      const page = await pdf.getPage(pageNum);
      try {
        const content = await page.getTextContent();
        const strings = content.items
          .filter((item) => typeof item.str === 'string')
          .map((item) => item.str)
          .filter(Boolean);
        const pageText = strings.join(' ').trim();
        extractedCharacters += pageText.length;
        if (extractedCharacters > 6_000_000) {
          throw new Error('This document contains too much extracted text to safely process in one session (6 million characters maximum).');
        }
        pageTexts.push(pageText);
        if (!pageText) pagesNeedingOcr.push(pageNum);
        onProgress?.({ current: pageNum, total: pdf.numPages, phase: 'extract' });
      } finally {
        page.cleanup();
      }
      // Yield periodically so large PDFs do not monopolise the main thread.
      if (pageNum % 8 === 0) {
        await new Promise((resolve) => setTimeout(resolve, 0));
      }
    }

    if (pagesNeedingOcr.length > 0 && !allowRemoteOcr) {
      const error = new Error(
        `This PDF contains ${pagesNeedingOcr.length} page(s) without selectable text. You can keep the local text extraction or approve OCR. Browser OCR is tried first where supported; if it cannot read a page, only that scanned page image may be sent to Vision AI.`
      );
      error.code = 'SCANNED_PDF_NEEDS_OCR';
      error.selectableText = pageTexts.join('\n\n').trim();
      error.scannedPageCount = pagesNeedingOcr.length;
      throw error;
    }

    let usedRemoteOcr = false;
    let remoteOcrPageCount = 0;
    if (pagesNeedingOcr.length > 0 && allowRemoteOcr) {
      const ocrResult = await runScannedPdfOcr(pdf, pagesNeedingOcr, onProgress);
      for (const result of ocrResult.pages) {
        pageTexts[result.pageNumber - 1] = result.text
          ? `[OCR — page ${result.pageNumber}]\n${result.text}`
          : `[No readable text detected on page ${result.pageNumber}]`;
      }
      usedRemoteOcr = ocrResult.usedRemoteOcr;
      remoteOcrPageCount = ocrResult.pages.filter((page) => page.method === 'vision-ai').length;
    }

    const fullText = pageTexts
      .map((pageText, index) => pageText || `[No selectable text on page ${index + 1}]`)
      .join('\n\n')
      .trim();
    if (!fullText) throw new Error('No readable text was found in this PDF.');

    return {
      text: fullText,
      pages: pageTexts,
      pageCount: pdf.numPages,
      usedRemoteOcr,
      ocrPageCount: pagesNeedingOcr.length,
      remoteOcrPageCount,
    };
  } catch (error) {
    if (error?.name === 'PasswordException') {
      throw new Error('This PDF is password-protected. Please provide an unlocked PDF.');
    }
    if (error?.name === 'InvalidPDFException' || error?.name === 'FormatError') {
      throw new Error('The PDF appears to be damaged or has an unsupported format.');
    }
    throw error;
  } finally {
    if (pdf) await pdf.destroy();
    else await loadingTask.destroy();
  }
}

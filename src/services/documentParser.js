import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

const MAX_PDF_SIZE_BYTES = 20 * 1024 * 1024;
const MAX_PDF_PAGES = 200;

async function hasPdfSignature(file) {
  const header = new Uint8Array(await file.slice(0, 5).arrayBuffer());
  return header.length === 5 &&
    header[0] === 0x25 && header[1] === 0x50 &&
    header[2] === 0x44 && header[3] === 0x46 && header[4] === 0x2d;
}

export async function extractTextFromPdf(file) {
  if (!file) throw new Error('No file provided.');
  if (file.size > MAX_PDF_SIZE_BYTES) {
    throw new Error('PDF is too large. Maximum supported size is 20 MB.');
  }
  if (!(await hasPdfSignature(file))) {
    throw new Error('The selected file does not contain a valid PDF signature.');
  }

  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({
    data: new Uint8Array(arrayBuffer),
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
    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum += 1) {
      const page = await pdf.getPage(pageNum);
      const content = await page.getTextContent();
      const strings = content.items
        .filter((item) => typeof item.str === 'string')
        .map((item) => item.str)
        .filter(Boolean);
      pageTexts.push(strings.join(' '));
      page.cleanup();
    }

    const fullText = pageTexts.join('\\n\\n').trim();
    if (!fullText) {
      throw new Error(
        'No selectable text was found in this PDF. It may be a scanned image-only document; OCR support is not available in this build yet.'
      );
    }

    return { text: fullText, pageCount: pdf.numPages };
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

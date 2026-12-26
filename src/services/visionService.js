const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'];
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export function validateImageFile(file) {
  if (!file) {
    return 'No image file selected.';
  }
  const hasValidMime = ALLOWED_TYPES.includes(file.type);
  const lowerName = (file.name || '').toLowerCase();
  const hasValidExt = ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
  if (!hasValidMime && !(file.type === '' && hasValidExt)) {
    return 'Unsupported format. Please upload a JPG, JPEG, PNG, or WEBP image.';
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return 'Image file is too large. Maximum supported size is 10 MB.';
  }
  return null;
}

async function hasValidImageSignature(file) {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const isPng =
    bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e &&
    bytes[3] === 0x47 && bytes[4] === 0x0d && bytes[5] === 0x0a &&
    bytes[6] === 0x1a && bytes[7] === 0x0a;
  const isWebp =
    bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 &&
    bytes[3] === 0x46 && bytes[8] === 0x57 && bytes[9] === 0x45 &&
    bytes[10] === 0x42 && bytes[11] === 0x50;
  return isJpeg || isPng || isWebp;
}

function normalizeVisionResult(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('Vision AI returned an invalid response.');
  }
  const textField = (value) => (typeof value === 'string' ? value.slice(0, 12000) : '');
  return {
    description: textField(data.description),
    mainObjects: Array.isArray(data.mainObjects)
      ? data.mainObjects.filter((item) => typeof item === 'string').slice(0, 30).map((item) => item.slice(0, 200))
      : [],
    visualDetails: textField(data.visualDetails),
    detectedText: textField(data.detectedText),
    simpleExplanation: textField(data.simpleExplanation),
  };
}

async function prepareVisionImage(file) {
  if (typeof createImageBitmap !== 'function') return file;
  let bitmap;
  let canvas;
  try {
    bitmap = await createImageBitmap(file);
    const maxDimension = 2048;
    const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size <= 3 * 1024 * 1024) return file;

    canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext('2d', { alpha: true });
    if (!context) return file;
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((resolve) => {
      canvas.toBlob(resolve, 'image/webp', 0.88);
    });
    return blob || file;
  } catch {
    return file;
  } finally {
    bitmap?.close();
    if (canvas) { canvas.width = 0; canvas.height = 0; }
  }
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      resolve(base64);
    };
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

async function detectTextLocally(image) {
  if (typeof window === 'undefined' || typeof window.TextDetector !== 'function') {
    return '';
  }
  try {
    const detector = new window.TextDetector();
    const blocks = await detector.detect(image);
    return blocks
      .map((block) => typeof block.rawValue === 'string' ? block.rawValue.trim() : '')
      .filter(Boolean)
      .join('\n')
      .slice(0, 12000);
  } catch {
    return '';
  }
}

function analyzeImageLocally(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();

    img.onload = async () => {
      try {
        const width = img.naturalWidth;
        const height = img.naturalHeight;
        const orientation =
          width > height ? 'landscape' : height > width ? 'portrait' : 'square';

        const canvas = document.createElement('canvas');
        const sampleSize = 64;
        canvas.width = sampleSize;
        canvas.height = sampleSize;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          throw new Error('Canvas 2D context is unavailable in this browser.');
        }
        ctx.drawImage(img, 0, 0, sampleSize, sampleSize);

        const { data } = ctx.getImageData(0, 0, sampleSize, sampleSize);
        let totalBrightness = 0;
        let rSum = 0;
        let gSum = 0;
        let bSum = 0;
        const pixelCount = data.length / 4;

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          rSum += r;
          gSum += g;
          bSum += b;
          totalBrightness += 0.299 * r + 0.587 * g + 0.114 * b;
        }

        const avgBrightness = Math.round(totalBrightness / pixelCount);
        const lighting =
          avgBrightness > 170 ? 'bright' : avgBrightness < 85 ? 'dark' : 'balanced';

        const avgR = Math.round(rSum / pixelCount);
        const avgG = Math.round(gSum / pixelCount);
        const avgB = Math.round(bSum / pixelCount);

        let dominantTone = 'neutral';
        if (avgR > avgG + 20 && avgR > avgB + 20) dominantTone = 'warm red/orange';
        else if (avgG > avgR + 20 && avgG > avgB + 20) dominantTone = 'green';
        else if (avgB > avgR + 20 && avgB > avgG + 20) dominantTone = 'cool blue';

        const detectedText = await detectTextLocally(img);
        URL.revokeObjectURL(url);

        const formatLabel = file.type
          ? file.type.replace('image/', '').toUpperCase()
          : (file.name || '').split('.').pop()?.toUpperCase() || 'IMAGE';

        resolve({
          description: `This is a ${orientation} image (${width} × ${height} pixels) with ${lighting} lighting and a ${dominantTone} color tone.`,
          mainObjects: [`${orientation} visual`, `${lighting} lighting`, `${dominantTone} tone`],
          visualDetails: `Resolution: ${width} × ${height} px. Average brightness: ${avgBrightness}/255. File format: ${formatLabel}.`,
          detectedText,
          simpleExplanation: detectedText
            ? 'Basic image metadata and text detection were processed locally. This is not full semantic image or diagram recognition.'
            : 'Basic image metadata was processed locally. Text detection is unavailable in this browser; full semantic image and diagram recognition requires a configured Vision AI service.',
        });
      } catch (err) {
        URL.revokeObjectURL(url);
        reject(err);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not load image for local analysis.'));
    };

    img.src = url;
  });
}

/**
 * Attempts a configured server-side Vision AI endpoint (VITE_VISION_API_URL),
 * and uses free local browser image analysis when no endpoint is configured.
 */
export async function explainImage(file) {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  if (!(await hasValidImageSignature(file))) {
    throw new Error('The selected file is not a valid JPG, PNG, or WEBP image.');
  }

  const endpoint = import.meta.env.VITE_VISION_API_URL?.trim() ||
    (typeof window !== 'undefined' && window.location.hostname.endsWith('.pages.dev')
      ? '/api/explain-image'
      : '');

  if (endpoint) {
    let parsedEndpoint;
    try {
      parsedEndpoint = new URL(endpoint);
    } catch {
      throw new Error('The configured Vision AI endpoint is not a valid URL.');
    }
    if (!['https:', 'http:'].includes(parsedEndpoint.protocol)) {
      throw new Error('The Vision AI endpoint must use HTTP or HTTPS.');
    }

    const preparedImage = await prepareVisionImage(file);
    const imageBase64 = await fileToBase64(preparedImage);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);
    let response;
    try {
      response = await fetch(parsedEndpoint.href, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          imageBase64,
          mimeType: preparedImage.type || (file.type === 'image/jpg' ? 'image/jpeg' : (file.type || (file.name.toLowerCase().endsWith('.png') ? 'image/png' :
            file.name.toLowerCase().endsWith('.webp') ? 'image/webp' : 'image/jpeg'))),
        }),
        signal: controller.signal,
      });
    } catch (error) {
      if (error.name === 'AbortError') {
        throw new Error('Vision AI request timed out after 30 seconds.');
      }
      throw new Error('Could not connect to the Vision AI service.');
    } finally {
      clearTimeout(timeoutId);
    }

    const contentType = response.headers.get('content-type') || '';
    if (response.status === 503) {
      let unavailable;
      try { unavailable = await response.json(); } catch { unavailable = null; }
      if (unavailable?.code === 'AI_BINDING_NOT_CONFIGURED') {
        return analyzeImageLocally(file);
      }
      throw new Error(unavailable?.error || 'Vision AI is not configured.');
    }
    if (!response.ok) {
      throw new Error(`Vision AI request failed with status ${response.status}.`);
    }
    if (!contentType.toLowerCase().includes('application/json')) {
      throw new Error('Vision AI returned an unexpected response format.');
    }
    let data;
    try {
      data = await response.json();
    } catch {
      throw new Error('Vision AI returned malformed JSON.');
    }
    return normalizeVisionResult(data);
  }

  return analyzeImageLocally(file);
}

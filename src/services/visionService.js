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

function analyzeImageLocally(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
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

        URL.revokeObjectURL(url);

        const formatLabel = file.type
          ? file.type.replace('image/', '').toUpperCase()
          : (file.name || '').split('.').pop()?.toUpperCase() || 'IMAGE';

        resolve({
          source: 'local-metadata',
          description: `The image is ${orientation} and measures ${width} × ${height} pixels.`,
          mainObjects: [],
          visualDetails: `Estimated lighting: ${lighting}. Average color tone: ${dominantTone}. Average brightness: ${avgBrightness}/255. File format: ${formatLabel}.`,
          detectedText: '',
          simpleExplanation: 'This is a basic image-property overview only. It does not identify objects, interpret diagrams, read text, or generate an AI image description.'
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

  const endpoint = import.meta.env.VITE_VISION_API_URL?.trim();

  if (endpoint) {
    const imageBase64 = await fileToBase64(file);
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        imageBase64,
        mimeType: file.type,
      }),
    });

    const contentType = response.headers.get('content-type') || '';
    if (response.ok && contentType.includes('application/json')) {
      const data = await response.json();
      return {
        source: 'vision-ai',
        description: data.description || '',
        mainObjects: Array.isArray(data.mainObjects) ? data.mainObjects : [],
        visualDetails: data.visualDetails || '',
        detectedText: data.detectedText || '',
        simpleExplanation: data.simpleExplanation || '',
      };
    }

    throw new Error(`Vision AI request failed with status ${response.status}.`);
  }

  return analyzeImageLocally(file);
}

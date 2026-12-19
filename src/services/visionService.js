const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export function validateImageFile(file) {
  if (!file) {
    return 'No image file selected.';
  }
  if (!ALLOWED_TYPES.includes(file.type)) {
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

/**
 * Sends an image to the server-side Vision AI endpoint (/api/explain-image by default).
 * Never exposes API keys in frontend code.
 */
export async function explainImage(file) {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const endpoint = import.meta.env.VITE_VISION_API_URL || '/api/explain-image';
  const imageBase64 = await fileToBase64(file);

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      imageBase64,
      mimeType: file.type,
    }),
  });

  if (!response.ok) {
    let errMessage = `Vision AI request failed with status ${response.status}.`;
    try {
      const errJson = await response.json();
      if (errJson?.error) errMessage = errJson.error;
    } catch {
      // Ignore JSON parse error
    }
    throw new Error(errMessage);
  }

  const data = await response.json();
  return {
    description: data.description || '',
    mainObjects: Array.isArray(data.mainObjects) ? data.mainObjects : [],
    visualDetails: data.visualDetails || '',
    detectedText: data.detectedText || '',
    simpleExplanation: data.simpleExplanation || '',
  };
}

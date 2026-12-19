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

/**
 * Sends an image to a configured server-side Vision AI endpoint.
 * Never exposes API keys in frontend code and never fakes an AI response
 * when no backend endpoint is configured.
 */
export async function explainImage(file) {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const endpoint = import.meta.env.VITE_VISION_API_URL;
  if (!endpoint) {
    throw new Error(
      'Vision AI backend endpoint is not configured. Set VITE_VISION_API_URL to connect your server-side Vision AI API.'
    );
  }

  const formData = new FormData();
  formData.append('image', file);

  const response = await fetch(endpoint, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const message = await response.text().catch(() => '');
    throw new Error(message || `Vision AI request failed with status ${response.status}.`);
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

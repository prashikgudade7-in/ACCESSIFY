export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error:
        'GEMINI_API_KEY is not configured on the server. Add GEMINI_API_KEY in your Vercel Project Environment Variables.',
    });
  }

  try {
    const { imageBase64, mimeType } = req.body || {};

    if (!imageBase64 || !mimeType) {
      return res.status(400).json({ error: 'Missing imageBase64 or mimeType in request body.' });
    }

    const prompt = `You are an accessibility assistant helping students and people with visual difficulties understand educational images.
Analyze this image and respond ONLY with valid JSON in this exact structure:
{
  "description": "A clear 2-3 sentence overview of the image.",
  "mainObjects": ["object 1", "object 2", "object 3"],
  "visualDetails": "Important layout, colors, labels, or relationships shown in the image.",
  "detectedText": "Any visible text in the image, or empty string if none.",
  "simpleExplanation": "A plain-language explanation of what this image teaches or communicates."
}`;

    const geminiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                {
                  inlineData: {
                    mimeType,
                    data: imageBase64,
                  },
                },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: 'application/json',
          },
        }),
      }
    );

    if (!geminiResponse.ok) {
      const errText = await geminiResponse.text().catch(() => '');
      return res.status(geminiResponse.status).json({
        error: `Vision AI provider error (${geminiResponse.status}): ${errText || 'Request failed'}`,
      });
    }

    const data = await geminiResponse.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const parsed = JSON.parse(rawText);

    return res.status(200).json({
      description: parsed.description || '',
      mainObjects: Array.isArray(parsed.mainObjects) ? parsed.mainObjects : [],
      visualDetails: parsed.visualDetails || '',
      detectedText: parsed.detectedText || '',
      simpleExplanation: parsed.simpleExplanation || '',
    });
  } catch (err) {
    return res.status(500).json({
      error: err?.message || 'Failed to analyze image.',
    });
  }
}

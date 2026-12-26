const MAX_TEXT_LENGTH = 20_000;

function getEndpoint() {
  return import.meta.env.VITE_TEXT_SIMPLIFIER_API_URL?.trim() ||
    (typeof window !== 'undefined' && window.location.hostname.endsWith('.pages.dev')
      ? '/api/simplify-text'
      : '');
}

function splitSentences(text) {
  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    const segmenter = new Intl.Segmenter(undefined, { granularity: 'sentence' });
    return [...segmenter.segment(text)].map((part) => part.segment.trim()).filter(Boolean);
  }
  return text.match(/[^.!?]+[.!?]?/g)?.map((part) => part.trim()).filter(Boolean) || [];
}

function simplifyCommonWords(text) {
  const replacements = [
    [/\butili[sz]e\b/gi, 'use'],
    [/\bapproximately\b/gi, 'about'],
    [/\bdemonstrate\b/gi, 'show'],
    [/\bcommence\b/gi, 'start'],
    [/\bterminate\b/gi, 'end'],
    [/\bobtain\b/gi, 'get'],
    [/\bsufficient\b/gi, 'enough'],
    [/\brequire\b/gi, 'need'],
    [/\btherefore\b/gi, 'so'],
    [/\bconsequently\b/gi, 'as a result'],
    [/\bin addition\b/gi, 'also'],
    [/\bprior to\b/gi, 'before'],
    [/\bsubsequent to\b/gi, 'after'],
  ];
  return replacements.reduce((value, [pattern, replacement]) => value.replace(pattern, replacement), text);
}

function localSimplification(text, mode) {
  const sentences = splitSentences(text);
  const keyPoints = mode === 'key-points'
    ? sentences.slice(0, 6)
    : mode === 'notes'
      ? sentences
      : [];
  let simplifiedText;
  if (mode === 'notes') {
    simplifiedText = sentences.map((sentence) => `• ${sentence}`).join('\n');
  } else if (mode === 'key-points') {
    simplifiedText = keyPoints.map((sentence) => `• ${sentence}`).join('\n');
  } else {
    simplifiedText = simplifyCommonWords(text)
      .replace(/;\s*/g, '.\n')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }
  return {
    simplifiedText: simplifiedText || text,
    keyPoints,
    importantTerms: [],
    source: 'local',
    notice: 'Local quick format only: wording and key sentences are adjusted with simple rules. No AI meaning analysis was performed.',
  };
}

export async function simplifyEducationalText(text, mode = 'simple') {
  const sourceText = typeof text === 'string' ? text.trim() : '';
  if (!sourceText) throw new Error('Enter educational text first.');
  if (sourceText.length > MAX_TEXT_LENGTH) {
    throw new Error('Text is too long. Maximum supported length is 20,000 characters.');
  }
  const safeMode = ['simple', 'notes', 'key-points'].includes(mode) ? mode : 'simple';
  const endpoint = getEndpoint();
  if (!endpoint) return localSimplification(sourceText, safeMode);

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 30000);
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ text: sourceText, mode: safeMode }),
      signal: controller.signal,
    });
    let data;
    try {
      data = await response.json();
    } catch {
      throw new Error('The simplification service returned an invalid response.');
    }
    if (response.status === 503 && data?.code === 'AI_BINDING_NOT_CONFIGURED') {
      return localSimplification(sourceText, safeMode);
    }
    if (!response.ok) throw new Error(data?.error || `Simplification failed (HTTP ${response.status}).`);
    if (typeof data?.simplifiedText !== 'string' || !data.simplifiedText.trim()) {
      throw new Error('The simplification service did not return readable text.');
    }
    return {
      simplifiedText: data.simplifiedText.slice(0, MAX_TEXT_LENGTH),
      keyPoints: Array.isArray(data.keyPoints)
        ? data.keyPoints.filter((item) => typeof item === 'string').slice(0, 20).map((item) => item.slice(0, 300))
        : [],
      importantTerms: Array.isArray(data.importantTerms)
        ? data.importantTerms.filter((item) => typeof item === 'string').slice(0, 20).map((item) => item.slice(0, 100))
        : [],
      source: 'ai',
      notice: 'AI-assisted rewrite. Check important facts, formulas, and definitions against your original material.',
    };
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('The simplification request timed out. Please try again.');
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

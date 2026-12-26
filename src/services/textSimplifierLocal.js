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
  return replacements.reduce((value, [pattern, replacement]) => value.replace(pattern, (match) => {
    const preserveCapitalization = match[0] === match[0].toUpperCase();
    return preserveCapitalization
      ? replacement[0].toUpperCase() + replacement.slice(1)
      : replacement;
  }), text);
}

export function localSimplification(text, mode = 'simple') {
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

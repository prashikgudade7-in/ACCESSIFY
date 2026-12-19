export function isSpeechSynthesisSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function getAvailableVoices() {
  if (!isSpeechSynthesisSupported()) return [];
  return window.speechSynthesis.getVoices();
}

export function stopSpeaking() {
  if (!isSpeechSynthesisSupported()) return;
  window.speechSynthesis.cancel();
}

export function pauseSpeaking() {
  if (!isSpeechSynthesisSupported()) return;
  window.speechSynthesis.pause();
}

export function resumeSpeaking() {
  if (!isSpeechSynthesisSupported()) return;
  window.speechSynthesis.resume();
}

export function speakText({
  text,
  voiceURI,
  lang = 'en-US',
  rate = 1,
  onStart,
  onEnd,
  onError,
  onBoundary,
}) {
  if (!isSpeechSynthesisSupported()) {
    onError?.('SpeechSynthesis API is not supported in this browser.');
    return null;
  }

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  utterance.rate = rate;

  if (voiceURI) {
    const voices = window.speechSynthesis.getVoices();
    const matched = voices.find((v) => v.voiceURI === voiceURI);
    if (matched) {
      utterance.voice = matched;
    }
  }

  utterance.onstart = () => onStart?.();
  utterance.onend = () => onEnd?.();
  utterance.onerror = (e) => {
    if (e.error === 'canceled' || e.error === 'interrupted') {
      return;
    }
    onError?.(e.error || 'Speech synthesis error');
  };
  utterance.onboundary = (e) => onBoundary?.(e);

  window.speechSynthesis.speak(utterance);
  return utterance;
}

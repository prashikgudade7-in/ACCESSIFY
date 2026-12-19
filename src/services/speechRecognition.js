export function isSpeechRecognitionSupported() {
  return (
    typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)
  );
}

export function createSpeechRecognition({
  lang = 'en-US',
  continuous = true,
  interimResults = true,
  onResult,
  onError,
  onEnd,
  onStart,
}) {
  if (!isSpeechRecognitionSupported()) {
    throw new Error('Web Speech API is not supported in this browser.');
  }

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = new SpeechRecognition();

  recognition.lang = lang;
  recognition.continuous = continuous;
  recognition.interimResults = interimResults;

  recognition.onstart = () => {
    onStart?.();
  };

  recognition.onresult = (event) => {
    let finalChunk = '';
    let interimChunk = '';

    for (let i = event.resultIndex; i < event.results.length; i += 1) {
      const result = event.results[i];
      const transcript = result[0]?.transcript || '';
      if (result.isFinal) {
        finalChunk += transcript;
      } else {
        interimChunk += transcript;
      }
    }

    onResult?.({ finalChunk, interimChunk });
  };

  recognition.onerror = (event) => {
    onError?.(event.error || 'unknown');
  };

  recognition.onend = () => {
    onEnd?.();
  };

  return recognition;
}

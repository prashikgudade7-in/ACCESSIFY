import { useEffect, useState } from 'react';
import { MessageSquareText, Volume2, VolumeX, Copy, Check } from 'lucide-react';
import { Button } from './Button';
import { useAccessibility } from '../hooks/useAccessibility';
import { isSpeechSynthesisSupported, speakText, stopSpeaking } from '../services/speechSynthesis';

const PHRASES = {
  en: [
    'Please give me a moment to communicate.',
    'Could you please write that down?',
    'Please speak one person at a time.',
    'I need some assistance, please.',
    'I understand. Thank you.',
    'Could you show me where to go?',
  ],
  hi: [
    'कृपया मुझे बात करने के लिए थोड़ा समय दें।',
    'क्या आप इसे लिख सकते हैं?',
    'कृपया एक समय में एक व्यक्ति बोलें।',
    'कृपया मेरी सहायता करें।',
    'मैं समझ गया/गई। धन्यवाद।',
    'कृपया मुझे रास्ता दिखा सकते हैं?',
  ],
};

export function QuickCommunication() {
  const { preferences } = useAccessibility();
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('');
  const [speaking, setSpeaking] = useState(false);
  const [copied, setCopied] = useState(false);
  const speechSupported = isSpeechSynthesisSupported();
  const language = preferences.speechLanguage || 'en-US';
  const phrases = language.toLowerCase().startsWith('hi') ? PHRASES.hi : PHRASES.en;

  useEffect(() => () => stopSpeaking(), []);

  const handleSpeak = () => {
    const value = message.trim();
    if (!value || !speechSupported) return;
    setStatus('');
    speakText({
      text: value,
      voiceURI: preferences.speechVoice,
      lang: language,
      rate: preferences.speechRate || 1,
      onStart: () => { setSpeaking(true); setStatus('Speaking your message.'); },
      onEnd: () => { setSpeaking(false); setStatus('Message finished.'); },
      onError: (error) => { setSpeaking(false); setStatus(`Speech could not start: ${error}`); },
    });
  };

  const handleStop = () => {
    stopSpeaking();
    setSpeaking(false);
    setStatus('Speech stopped.');
  };

  const handleCopy = async () => {
    if (!message.trim()) return;
    try {
      await navigator.clipboard.writeText(message.trim());
      setCopied(true);
      setStatus('Message copied.');
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setStatus('Clipboard access is unavailable. Select the text and copy it manually.');
    }
  };

  return (
    <section className="surface-card rounded-2xl p-6 space-y-4" aria-labelledby="quick-communication-heading">
      <div className="flex items-center gap-2">
        <MessageSquareText className="w-5 h-5 text-[var(--accent)]" aria-hidden="true" />
        <h2 id="quick-communication-heading" className="font-semibold">Quick Communication</h2>
      </div>
      <p className="text-sm text-[var(--text-secondary)]">
        Select a ready-made phrase or write your own message. You can show it on screen, copy it, or have your device speak it aloud.
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {phrases.map((phrase) => (
          <button
            key={phrase}
            type="button"
            onClick={() => { setMessage(phrase); setStatus('Phrase selected.'); }}
            className="min-h-11 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-2 text-left text-sm hover:border-[var(--accent)] hover:bg-[var(--accent-soft)] focus-visible:outline-3 focus-visible:outline-offset-2"
          >
            {phrase}
          </button>
        ))}
      </div>
      <label htmlFor="quick-communication-message" className="block text-sm font-medium">
        Your message
      </label>
      <textarea
        id="quick-communication-message"
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        rows={3}
        maxLength={500}
        placeholder="Type a message to show or speak..."
        className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] p-3 text-sm text-[var(--text-primary)]"
      />
      <div className="flex flex-wrap gap-2">
        <Button onClick={handleSpeak} disabled={!speechSupported || !message.trim() || speaking}>
          <Volume2 className="w-4 h-4" aria-hidden="true" />
          <span>Speak message</span>
        </Button>
        {speaking && (
          <Button variant="outline" onClick={handleStop}>
            <VolumeX className="w-4 h-4" aria-hidden="true" />
            <span>Stop speech</span>
          </Button>
        )}
        <Button variant="outline" onClick={handleCopy} disabled={!message.trim()}>
          {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          <span>{copied ? 'Copied' : 'Copy message'}</span>
        </Button>
      </div>
      <p className="text-xs text-[var(--text-secondary)]" role="status" aria-live="polite">
        {status || (speechSupported ? 'Speech output uses your browser voice settings.' : 'Speech output is unavailable in this browser; you can still display and copy messages.')}
      </p>
    </section>
  );
}

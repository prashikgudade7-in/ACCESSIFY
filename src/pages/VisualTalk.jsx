import { useEffect, useRef, useState } from 'react';
import { MessageSquareText, Mic, MicOff, Volume2, Square, Trash2, Languages, AlertCircle } from 'lucide-react';
import { WorkspaceLayout } from '../components/WorkspaceLayout';
import { Button } from '../components/Button';
import { PageHeader } from '../components/PageHeader';
import { useAccessibility } from '../hooks/useAccessibility';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const QUICK_PHRASES = [
  'Hello',
  'I am deaf. Please write it down.',
  'I cannot speak. Please give me a moment.',
  'Please speak slowly.',
  'I need help.',
  'Please call my family.',
  'Where is the nearest hospital?',
  'Please wait.',
  'Thank you.',
];

export function VisualTalk() {
  useDocumentTitle('Visual Talk', 'Two-way speech and text communication with large readable text.');
  const { preferences, recordToolUsage } = useAccessibility();
  const [message, setMessage] = useState('');
  const [heardText, setHeardText] = useState('');
  const [language, setLanguage] = useState(preferences.speechLanguage || 'en-US');
  const [listening, setListening] = useState(false);
  const [error, setError] = useState('');
  const recognitionRef = useRef(null);

  const SpeechRecognition = typeof window !== 'undefined'
    ? window.SpeechRecognition || window.webkitSpeechRecognition
    : null;

  useEffect(() => {
    recordToolUsage('visual-talk');
    return () => {
      recognitionRef.current?.stop();
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    };
  }, [recordToolUsage]);

  const speak = () => {
    if (!message.trim() || !('speechSynthesis' in window)) {
      setError('Text-to-speech is not available in this browser.');
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(message.trim());
    utterance.lang = language;
    utterance.rate = preferences.speechRate || 1;
    window.speechSynthesis.speak(utterance);
    setError('');
  };

  const startListening = () => {
    if (!SpeechRecognition) {
      setError('Speech recognition is not supported in this browser. You can still type messages.');
      return;
    }
    recognitionRef.current?.stop();
    const recognition = new SpeechRecognition();
    recognition.lang = language;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.onresult = (event) => {
      let transcript = '';
      for (let i = 0; i < event.results.length; i += 1) {
        transcript += event.results[i][0].transcript + (event.results[i].isFinal ? ' ' : '');
      }
      setHeardText(transcript.trim());
    };
    recognition.onerror = (event) => {
      setError(event.error === 'not-allowed'
        ? 'Microphone permission was denied. Allow microphone access in your browser settings.'
        : `Speech recognition error: ${event.error}`);
      setListening(false);
    };
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    try {
      recognition.start();
      setListening(true);
      setError('');
    } catch {
      setError('Could not start speech recognition. Please try again.');
      setListening(false);
    }
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    setListening(false);
  };

  return (
    <WorkspaceLayout title="Visual Talk">
      <div className="max-w-5xl space-y-6">
        <PageHeader
          title="Visual Talk"
          description="A simple two-way communication space: type a message to show or speak it, or turn speech into readable text."
        />

        <div className="surface-card rounded-2xl p-4 sm:p-5 flex flex-wrap items-center gap-3">
          <Languages className="w-5 h-5 text-[var(--accent)]" aria-hidden="true" />
          <label htmlFor="talk-language" className="text-sm font-semibold">Speech language</label>
          <select
            id="talk-language"
            value={language}
            onChange={(event) => setLanguage(event.target.value)}
            className="min-h-11 rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 text-sm"
          >
            <option value="en-US">English (US)</option>
            <option value="en-IN">English (India)</option>
            <option value="hi-IN">Hindi</option>
            <option value="mr-IN">Marathi</option>
          </select>
          <span className="text-xs text-[var(--text-secondary)]">Recognition and available voices depend on your browser and device.</span>
        </div>

        {error && (
          <div role="alert" className="surface-card rounded-xl p-4 flex gap-3 border-l-4 border-l-[var(--warning)]">
            <AlertCircle className="w-5 h-5 shrink-0 text-[var(--warning)]" aria-hidden="true" />
            <p className="text-sm">{error}</p>
          </div>
        )}

        <div className="grid lg:grid-cols-2 gap-6">
          <section className="surface-card rounded-2xl p-5 sm:p-6 space-y-4" aria-labelledby="say-heading">
            <div className="flex items-center gap-3">
              <MessageSquareText className="w-6 h-6 text-[var(--accent)]" aria-hidden="true" />
              <div>
                <h2 id="say-heading" className="font-semibold text-lg">I want to say</h2>
                <p className="text-sm text-[var(--text-secondary)]">Type a message to display clearly or read it aloud.</p>
              </div>
            </div>
            <label htmlFor="talk-message" className="sr-only">Message to display or speak</label>
            <textarea
              id="talk-message"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              rows={6}
              placeholder="Type your message here..."
              className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] p-4 text-lg leading-relaxed"
            />
            <div className="rounded-xl bg-[var(--bg-muted)] p-5 min-h-28 flex items-center justify-center">
              <p aria-live="polite" className="text-center text-2xl sm:text-3xl font-semibold break-words">
                {message.trim() || 'Your message will appear here.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button onClick={speak} disabled={!message.trim()}>
                <Volume2 className="w-4 h-4" aria-hidden="true" /> Speak message
              </Button>
              <Button variant="outline" onClick={() => window.speechSynthesis?.cancel()}>
                <Square className="w-4 h-4" aria-hidden="true" /> Stop voice
              </Button>
              <Button variant="ghost" onClick={() => setMessage('')} disabled={!message}>
                <Trash2 className="w-4 h-4" aria-hidden="true" /> Clear
              </Button>
            </div>
          </section>

          <section className="surface-card rounded-2xl p-5 sm:p-6 space-y-4" aria-labelledby="understand-heading">
            <div className="flex items-center gap-3">
              <Mic className="w-6 h-6 text-[var(--accent)]" aria-hidden="true" />
              <div>
                <h2 id="understand-heading" className="font-semibold text-lg">I want to understand</h2>
                <p className="text-sm text-[var(--text-secondary)]">Turn nearby speech into text on this screen.</p>
              </div>
            </div>
            <div className="rounded-xl bg-[var(--bg-muted)] p-5 min-h-64">
              <p aria-live="polite" aria-atomic="true" className="text-xl sm:text-2xl leading-relaxed break-words">
                {heardText || 'Recognised speech will appear here.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {!listening ? (
                <Button onClick={startListening}>
                  <Mic className="w-4 h-4" aria-hidden="true" /> Start listening
                </Button>
              ) : (
                <Button variant="secondary" onClick={stopListening}>
                  <MicOff className="w-4 h-4" aria-hidden="true" /> Stop listening
                </Button>
              )}
              <Button variant="ghost" onClick={() => setHeardText('')} disabled={!heardText}>
                <Trash2 className="w-4 h-4" aria-hidden="true" /> Clear text
              </Button>
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              Microphone access is used only after you press Start listening. Speech recognition availability and processing vary by browser. This page does not save transcripts.
            </p>
          </section>
        </div>

        <section className="surface-card rounded-2xl p-5 sm:p-6 space-y-4" aria-labelledby="phrases-heading">
          <div>
            <h2 id="phrases-heading" className="font-semibold text-lg">Quick phrases</h2>
            <p className="text-sm text-[var(--text-secondary)]">Select a phrase to place it in the display message.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {QUICK_PHRASES.map((phrase) => (
              <button
                key={phrase}
                type="button"
                onClick={() => setMessage(phrase)}
                className="min-h-14 rounded-xl border border-[var(--border-color)] px-4 py-3 text-left text-sm font-medium hover:bg-[var(--bg-muted)] focus-visible:outline-offset-4"
              >
                {phrase}
              </button>
            ))}
          </div>
        </section>
      </div>
    </WorkspaceLayout>
  );
}

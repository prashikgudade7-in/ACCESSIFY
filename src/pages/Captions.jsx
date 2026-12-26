import { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  Pause,
  Play,
  Trash2,
  Copy,
  Download,
  AlertCircle,
  Check,
} from 'lucide-react';
import { WorkspaceLayout } from '../components/WorkspaceLayout';
import { Button } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import { PageHeader } from '../components/PageHeader';
import { StatusBadge } from '../components/StatusBadge';
import { useAccessibility } from '../hooks/useAccessibility';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import {
  isSpeechRecognitionSupported,
  createSpeechRecognition,
} from '../services/speechRecognition';

const LANGUAGES = [
  { code: 'en-US', label: 'English (US)' },
  { code: 'en-GB', label: 'English (UK)' },
  { code: 'hi-IN', label: 'Hindi (India)' },
  { code: 'es-ES', label: 'Spanish (Spain)' },
  { code: 'fr-FR', label: 'French (France)' },
  { code: 'de-DE', label: 'German (Germany)' },
  { code: 'ja-JP', label: 'Japanese (Japan)' },
];

export function Captions() {
  useDocumentTitle(
    'Live Captions',
    'Convert spoken lectures and conversations into real-time readable captions in your browser.'
  );
  const { preferences, updatePreference, recordToolUsage } = useAccessibility();
  const supported = isSpeechRecognitionSupported();

  const [language, setLanguage] = useState(preferences.speechLanguage || 'en-US');
  const [status, setStatus] = useState('idle'); // 'idle' | 'listening' | 'paused'
  const [finalTranscript, setFinalTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [autoScroll, setAutoScroll] = useState(true);
  const [showTimestamps, setShowTimestamps] = useState(false);

  const recognitionRef = useRef(null);
  const manualStopRef = useRef(false);
  const transcriptEndRef = useRef(null);
  const showTimestampsRef = useRef(showTimestamps);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    showTimestampsRef.current = showTimestamps;
  }, [showTimestamps]);

  useEffect(() => {
    recordToolUsage('captions');
  }, [recordToolUsage]);

  useEffect(() => {
    if (autoScroll && transcriptEndRef.current) {
      transcriptEndRef.current.scrollIntoView({ behavior: preferences.reducedMotion ? 'auto' : 'smooth', block: 'end' });
    }
  }, [finalTranscript, interimTranscript, autoScroll, preferences.reducedMotion]);

  useEffect(() => {
    return () => {
      manualStopRef.current = true;
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // Ignore cleanup errors
        }
      }
    };
  }, []);

  const startListening = () => {
    if (!supported) return;
    setError('');
    manualStopRef.current = false;

    try {
      const recognition = createSpeechRecognition({
        lang: language,
        continuous: true,
        interimResults: true,
        onStart: () => {
          setStatus('listening');
        },
        onResult: ({ finalChunk, interimChunk }) => {
          setError('');
          if (finalChunk) {
            const stamp = showTimestampsRef.current
              ? `[${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}] `
              : '';
            const segment = `${stamp}${finalChunk.trim()}`;
            setFinalTranscript((prev) => (prev ? `${prev}\n${segment}` : segment));
          }
          setInterimTranscript(interimChunk);
        },
        onError: (errCode) => {
          if (errCode === 'not-allowed' || errCode === 'service-not-allowed') {
            setError(
              'Microphone permission was denied. Please allow microphone access in your browser settings.'
            );
            setStatus('idle');
          } else if (errCode === 'no-speech') {
            setError('No speech was detected. Try speaking closer to your microphone.');
          } else if (errCode !== 'aborted') {
            setError(`Speech recognition error: ${errCode}`);
            setStatus('idle');
          }
        },
        onEnd: () => {
          recognitionRef.current = null;
          setInterimTranscript('');
          if (!manualStopRef.current) {
            setStatus('idle');
          }
        },
      });

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      setError(err.message || 'Unable to start speech recognition.');
      setStatus('idle');
    }
  };

  const stopListening = () => {
    manualStopRef.current = true;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore
      }
    }
    setInterimTranscript('');
    setStatus('idle');
  };

  const pauseListening = () => {
    manualStopRef.current = true;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore
      }
    }
    setInterimTranscript('');
    setStatus('paused');
  };

  const handleClear = () => {
    setFinalTranscript('');
    setInterimTranscript('');
    setError('');
  };

  const handleCopy = async () => {
    const text = [finalTranscript, interimTranscript].filter(Boolean).join('\n').trim();
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('Could not copy transcript to clipboard.');
    }
  };

  const handleDownload = () => {
    const text = [finalTranscript, interimTranscript].filter(Boolean).join('\n').trim();
    if (!text) return;
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `accessify-transcript-${new Date().toISOString().slice(0, 10)}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const hasTranscript = Boolean(finalTranscript || interimTranscript);

  return (
    <WorkspaceLayout title="Live Captions">
      <div className="max-w-4xl space-y-6">
        <PageHeader
          title="Live Captions"
          description="Convert spoken lectures and conversations into real-time readable text."
          actions={
            <div role="status" aria-live="polite">
              <StatusBadge
                dot
                variant={
                  status === 'listening'
                    ? 'success'
                    : status === 'paused'
                    ? 'warning'
                    : 'neutral'
                }
              >
                {status === 'listening'
                  ? 'Listening'
                  : status === 'paused'
                  ? 'Paused'
                  : 'Ready'}
              </StatusBadge>
            </div>
          }
        />

        {!supported && (
          <div
            role="alert"
            className="surface-card rounded-2xl p-5 border-l-4 border-l-[#D97706] flex items-start gap-3"
          >
            <AlertCircle className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h2 className="font-semibold text-sm">Browser Speech Recognition Unavailable</h2>
              <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                Your current browser does not support the Web Speech API (SpeechRecognition).
                Please use a supported desktop or mobile browser such as Google Chrome or Microsoft
                Edge for Live Captions.
              </p>
            </div>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="surface-card rounded-xl p-4 border-l-4 border-l-[#DC2626] flex items-start gap-3"
          >
            <AlertCircle className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-sm">{error}</p>
          </div>
        )}

        {/* Controls */}
        <section className="surface-card rounded-2xl p-6 space-y-5" aria-label="Caption controls">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              {status !== 'listening' ? (
                <Button
                  size="lg"
                  onClick={startListening}
                  disabled={!supported}
                  aria-label={status === 'paused' ? 'Resume listening' : 'Start listening'}
                >
                  {status === 'paused' ? (
                    <Play className="w-5 h-5" aria-hidden="true" />
                  ) : (
                    <Mic className="w-5 h-5" aria-hidden="true" />
                  )}
                  <span>{status === 'paused' ? 'Resume Listening' : 'Start Listening'}</span>
                </Button>
              ) : (
                <>
                  <Button variant="secondary" size="lg" onClick={pauseListening}>
                    <Pause className="w-5 h-5" aria-hidden="true" />
                    <span>Pause</span>
                  </Button>
                  <Button variant="danger" size="lg" onClick={stopListening}>
                    <MicOff className="w-5 h-5" aria-hidden="true" />
                    <span>Stop Listening</span>
                  </Button>
                </>
              )}
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="caption-language" className="text-sm font-medium">
                Language:
              </label>
              <select
                id="caption-language"
                value={language}
                onChange={(e) => {
                  setLanguage(e.target.value);
                  updatePreference('speechLanguage', e.target.value);
                }}
                disabled={status === 'listening'}
                className="px-3 py-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] text-sm"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-4 border-t border-[var(--border-color)]">
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopy}
              disabled={!hasTranscript}
            >
              {copied ? (
                <Check className="w-4 h-4 text-[#16A34A]" aria-hidden="true" />
              ) : (
                <Copy className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{copied ? 'Copied' : 'Copy Transcript'}</span>
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={handleDownload}
              disabled={!hasTranscript}
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Download TXT</span>
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={handleClear}
              disabled={!hasTranscript}
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              <span>Clear</span>
            </Button>

            <div className="ml-auto flex flex-wrap items-center gap-4 text-xs">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoScroll}
                  onChange={(e) => setAutoScroll(e.target.checked)}
                  className="w-4 h-4 accent-[var(--accent)]"
                />
                <span>Auto-scroll</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showTimestamps}
                  onChange={(e) => setShowTimestamps(e.target.checked)}
                  className="w-4 h-4 accent-[var(--accent)]"
                />
                <span>Timestamps</span>
              </label>
            </div>
          </div>
        </section>

        <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
          Privacy note: microphone access starts only when you select Start Listening. Speech
          recognition is provided by your browser and may process audio using its speech service;
          ACCESSIFY does not store a recording.
        </p>

        {/* Transcript Area */}
        <section
          aria-label="Live transcript"
          role="log"
          aria-live="polite"
          aria-relevant="additions"
          className="surface-card rounded-2xl p-6 min-h-[260px]"
        >
          {!hasTranscript ? (
            <EmptyState
              icon={Mic}
              title="No captions yet"
              description="Click Start Listening and begin speaking. Recognized words will appear here in real time."
            />
          ) : (
            <div className="space-y-2 text-lg leading-relaxed whitespace-pre-line">
              {finalTranscript && finalTranscript.split('\n').map((segment, index) => (
                <p key={index} style={{ color: 'var(--text-primary)' }}>{segment}</p>
              ))}
              {interimTranscript && (
                <p className="italic" style={{ color: 'var(--text-secondary)' }}>
                  {interimTranscript}
                </p>
              )}
              <div ref={transcriptEndRef} />
            </div>
          )}
        </section>
      </div>
    </WorkspaceLayout>
  );
}

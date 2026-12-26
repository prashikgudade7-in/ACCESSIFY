import { useEffect, useState } from 'react';
import { BookOpenText, Sparkles, Copy, Check, Volume2, VolumeX, RotateCcw, AlertCircle } from 'lucide-react';
import { WorkspaceLayout } from '../components/WorkspaceLayout';
import { PageHeader } from '../components/PageHeader';
import { Button } from '../components/Button';
import { useAccessibility } from '../hooks/useAccessibility';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { simplifyEducationalText } from '../services/textSimplifierService';
import { isSpeechSynthesisSupported, speakText, stopSpeaking } from '../services/speechSynthesis';

const MODES = [
  { value: 'simple', label: 'Plain language', description: 'Rewrite in clearer language with shorter sentences.' },
  { value: 'notes', label: 'Study notes', description: 'Organize the passage into short notes.' },
  { value: 'key-points', label: 'Key points', description: 'Highlight the main ideas to review.' },
];

export function LearningSimplifier() {
  useDocumentTitle('Learning Simplifier', 'Turn dense study passages into plain-language explanations, notes, and key ideas.');
  const { preferences, recordToolUsage } = useAccessibility();
  const [sourceText, setSourceText] = useState('');
  const [mode, setMode] = useState('simple');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const speechSupported = isSpeechSynthesisSupported();

  useEffect(() => {
    recordToolUsage('simplifier');
  }, [recordToolUsage]);

  useEffect(() => () => stopSpeaking(), []);

  const handleSimplify = async (event) => {
    event.preventDefault();
    if (!sourceText.trim()) {
      setError('Paste a lesson, paragraph, or study passage first.');
      return;
    }
    setLoading(true);
    setError('');
    setResult(null);
    stopSpeaking();
    setSpeaking(false);
    try {
      const output = await simplifyEducationalText(sourceText, mode);
      setResult(output);
    } catch (err) {
      setError(err.message || 'Could not simplify this passage.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!result?.simplifiedText) return;
    try {
      await navigator.clipboard.writeText(result.simplifiedText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setError('Clipboard access is unavailable. Select the result and copy it manually.');
    }
  };

  const handleSpeak = () => {
    if (!result?.simplifiedText || !speechSupported) return;
    stopSpeaking();
    setSpeaking(true);
    speakText({
      text: result.simplifiedText,
      voiceURI: preferences.speechVoice,
      lang: preferences.speechLanguage || 'en-US',
      rate: preferences.speechRate || 1,
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
      onError: () => {
        setSpeaking(false);
        setError('Speech output could not start in this browser.');
      },
    });
  };

  const handleStop = () => {
    stopSpeaking();
    setSpeaking(false);
  };

  const handleClear = () => {
    handleStop();
    setSourceText('');
    setResult(null);
    setError('');
    setCopied(false);
  };

  return (
    <WorkspaceLayout title="Learning Simplifier">
      <div className="max-w-5xl space-y-6">
        <PageHeader
          title="Learning Simplifier"
          description="Turn dense study passages into clearer explanations, organized notes, or key ideas."
        />

        <div className="surface-card rounded-2xl p-5 sm:p-6 space-y-3">
          <div className="flex items-start gap-3">
            <BookOpenText className="w-6 h-6 text-[var(--accent)] shrink-0" aria-hidden="true" />
            <div>
              <h2 className="font-semibold">How your text is processed</h2>
              <p className="text-sm mt-1 text-[var(--text-secondary)]">
                Your passage is sent to the configured AI service only when you select Simplify.
                If AI is not enabled, ACCESSIFY uses a clearly labelled local formatting fallback.
                Avoid entering private or confidential information.
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSimplify} className="surface-card rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label htmlFor="learning-source" className="text-sm font-semibold">Study passage</label>
            <span className="text-xs text-[var(--text-secondary)]">{sourceText.length.toLocaleString()} / 20,000 characters</span>
          </div>
          <textarea
            id="learning-source"
            value={sourceText}
            onChange={(event) => setSourceText(event.target.value.slice(0, 20000))}
            rows={9}
            maxLength={20000}
            placeholder="Paste a lesson, textbook paragraph, science explanation, or study notes..."
            className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] p-4 text-sm leading-relaxed text-[var(--text-primary)]"
            aria-describedby="learning-source-help"
          />
          <p id="learning-source-help" className="text-xs text-[var(--text-secondary)]">
            Keep equations, measurements, and important context in the original passage. Review the result before using it for schoolwork.
          </p>

          <div className="grid sm:grid-cols-[1fr_auto] gap-3 items-end">
            <div>
              <label htmlFor="simplifier-mode" className="block text-sm font-semibold mb-1.5">Output style</label>
              <select
                id="simplifier-mode"
                value={mode}
                onChange={(event) => setMode(event.target.value)}
                className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-2.5 text-sm"
              >
                {MODES.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
              </select>
              <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
                {MODES.find((item) => item.value === mode)?.description}
              </p>
            </div>
            <div className="flex gap-2">
              <Button type="submit" disabled={loading || !sourceText.trim()}>
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                <span>{loading ? 'Working...' : 'Simplify'}</span>
              </Button>
              <Button type="button" variant="outline" onClick={handleClear} disabled={loading || (!sourceText && !result)}>
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Clear</span>
              </Button>
            </div>
          </div>
        </form>

        {error && (
          <div role="alert" className="surface-card rounded-xl p-4 border-l-4 border-l-[#DC2626] flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-[#DC2626] shrink-0" aria-hidden="true" />
            <p className="text-sm">{error}</p>
          </div>
        )}

        {loading && (
          <div className="surface-card rounded-2xl p-6" role="status" aria-live="polite">
            <p className="text-sm text-[var(--text-secondary)]">Preparing your study passage...</p>
          </div>
        )}

        {result && (
          <section className="surface-card rounded-2xl p-5 sm:p-6 space-y-5" aria-labelledby="simplifier-result-heading">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 id="simplifier-result-heading" className="text-lg font-semibold">Your learning version</h2>
                <span className="inline-flex mt-2 rounded-full px-2.5 py-1 text-xs font-medium bg-[var(--accent-soft)] text-[var(--accent)]">
                  {result.source === 'ai' ? 'AI-assisted' : 'Local quick format'}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" onClick={handleCopy}>
                  {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </Button>
                {speechSupported && (
                  <Button type="button" variant="outline" onClick={speaking ? handleStop : handleSpeak}>
                    {speaking ? <VolumeX className="w-4 h-4" aria-hidden="true" /> : <Volume2 className="w-4 h-4" aria-hidden="true" />}
                    <span>{speaking ? 'Stop' : 'Read aloud'}</span>
                  </Button>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] p-4 sm:p-5">
              <p className="whitespace-pre-wrap text-sm sm:text-base leading-7 text-[var(--text-primary)]">{result.simplifiedText}</p>
            </div>

            {result.keyPoints?.length > 0 && (
              <div className="space-y-2">
                <h3 className="font-semibold text-sm">{result.source === "ai" ? "Main ideas" : "Selected sentences"}</h3>
                <ul className="list-disc pl-5 space-y-1.5 text-sm text-[var(--text-secondary)]">
                  {result.keyPoints.map((point, index) => <li key={index}>{point}</li>)}
                </ul>
              </div>
            )}

            {result.importantTerms?.length > 0 && (
              <div className="space-y-2">
                <h3 className="font-semibold text-sm">Important terms</h3>
                <div className="flex flex-wrap gap-2">
                  {result.importantTerms.map((term, index) => (
                    <span key={index} className="rounded-lg border border-[var(--border-color)] px-3 py-1.5 text-xs">{term}</span>
                  ))}
                </div>
              </div>
            )}

            <p className="text-xs text-[var(--text-secondary)]" role="note">{result.notice}</p>
          </section>
        )}
      </div>
    </WorkspaceLayout>
  );
}

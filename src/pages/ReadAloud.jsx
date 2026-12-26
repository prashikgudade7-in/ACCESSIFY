import { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  Square,
  Upload,
  Trash2,
  FileText,
  AlertCircle,
  Volume2,
  Mic,
  MicOff,
} from 'lucide-react';
import { WorkspaceLayout } from '../components/WorkspaceLayout';
import { Button } from '../components/Button';
import { LoadingState } from '../components/LoadingState';
import { PageHeader } from '../components/PageHeader';
import { useAccessibility } from '../hooks/useAccessibility';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { extractTextFromPdf } from '../services/documentParser';
import {
  isSpeechSynthesisSupported,
  getAvailableVoices,
  speakText,
  pauseSpeaking,
  resumeSpeaking,
  stopSpeaking,
} from '../services/speechSynthesis';
import { isSpeechRecognitionSupported, createSpeechRecognition } from '../services/speechRecognition';

export function ReadAloud() {
  useDocumentTitle(
    'Read Aloud',
    'Convert typed text, pasted articles, or local PDF documents into spoken audio.'
  );
  const { preferences, recordToolUsage } = useAccessibility();
  const supported = isSpeechSynthesisSupported();
  const dictationSupported = isSpeechRecognitionSupported();

  const [text, setText] = useState('');
  const [voices, setVoices] = useState([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState(preferences.speechVoice || '');
  const [rate, setRate] = useState(preferences.speechRate || 1);
  const [readerFontSize, setReaderFontSize] = useState(16);
  const [comfortableWidth, setComfortableWidth] = useState(false);

  const [playbackState, setPlaybackState] = useState('idle'); // 'idle' | 'playing' | 'paused'
  const [progress, setProgress] = useState(0);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [pdfInfo, setPdfInfo] = useState(null);
  const [error, setError] = useState('');
  const [dictating, setDictating] = useState(false);
  const [dictationPreview, setDictationPreview] = useState('');
  const [pendingOcrFile, setPendingOcrFile] = useState(null);
  const [ocrProgress, setOcrProgress] = useState(null);
  const dictationRef = useRef(null);

  const fileInputRef = useRef(null);

  useEffect(() => {
    recordToolUsage('read-aloud');
  }, [recordToolUsage]);

  useEffect(() => {
    if (!supported) return;

    const loadVoices = () => {
      const list = getAvailableVoices();
      setVoices(list);
    };

    loadVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);

    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
      stopSpeaking();
    };
  }, [supported]);


  useEffect(() => () => {
    if (dictationRef.current) {
      try { dictationRef.current.stop(); } catch { /* already stopped */ }
    }
  }, []);

  const startDictation = () => {
    if (!dictationSupported || dictating) return;
    setError('');
    try {
      const recognition = createSpeechRecognition({
        lang: preferences.speechLanguage || 'en-US',
        continuous: true,
        interimResults: true,
        onStart: () => setDictating(true),
        onResult: ({ finalChunk, interimChunk }) => {
          if (finalChunk.trim()) {
            setText((previous) => [previous.trimEnd(), finalChunk.trim()].filter(Boolean).join(' '));
          }
          setDictationPreview(interimChunk);
        },
        onError: (code) => {
          setError(code === 'not-allowed'
            ? 'Microphone permission was denied. Allow microphone access to dictate text.'
            : `Dictation error: ${code}`);
          setDictating(false);
        },
        onEnd: () => {
          dictationRef.current = null;
          setDictating(false);
          setDictationPreview('');
        },
      });
      dictationRef.current = recognition;
      recognition.start();
    } catch (err) {
      dictationRef.current = null;
      setDictating(false);
      setError(err.message || 'Could not start dictation.');
    }
  };

  const stopDictation = () => {
    if (dictationRef.current) {
      try { dictationRef.current.stop(); } catch { /* already stopped */ }
    }
    dictationRef.current = null;
    setDictating(false);
    setDictationPreview('');
  };

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
  const charCount = text.length;

  const handlePlay = () => {
    if (!supported || !text.trim()) return;
    if (dictating) stopDictation();
    setError('');

    if (playbackState === 'paused') {
      resumeSpeaking();
      setPlaybackState('playing');
      return;
    }

    setProgress(0);
    speakText({
      text,
      voiceURI: selectedVoiceURI,
      lang: preferences.speechLanguage || 'en-US',
      rate,
      onStart: () => setPlaybackState('playing'),
      onBoundary: (event) => {
        if (typeof event.charIndex === 'number' && text.length > 0) {
          const pct = Math.min(100, Math.round((event.charIndex / text.length) * 100));
          setProgress(pct);
        }
      },
      onEnd: () => {
        setPlaybackState('idle');
        setProgress(100);
      },
      onError: (errMsg) => {
        setError(`Speech playback error: ${errMsg}`);
        setPlaybackState('idle');
      },
    });
  };

  const handlePause = () => {
    if (playbackState !== 'playing') return;
    pauseSpeaking();
    setPlaybackState('paused');
  };

  const handleStop = () => {
    stopSpeaking();
    setPlaybackState('idle');
    setProgress(0);
  };

  const handleClear = () => {
    stopDictation();
    handleStop();
    setText('');
    setPdfInfo(null);
    setPendingOcrFile(null);
    setOcrProgress(null);
    setError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handlePdfUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError('');
    setPendingOcrFile(null);
    setOcrProgress(null);
    setPdfInfo(null);
    setText('');
    setPdfLoading(true);
    stopDictation();
    handleStop();

    try {
      const result = await extractTextFromPdf(file);
      setText(result.text);
      setPdfInfo({ name: file.name, pages: result.pageCount });
    } catch (err) {
      if (err.code === 'SCANNED_PDF_NEEDS_OCR') {
        setPendingOcrFile(file);
        setText(err.selectableText || '[No selectable text was found. Scanned-page OCR has not been run.]');
      }
      setError(err.message || 'Failed to extract text from PDF.');
    } finally {
      setPdfLoading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };


  const handleRemoteOcr = async () => {
    if (!pendingOcrFile) return;
    setError('');
    setPdfLoading(true);
    setOcrProgress({ current: 0, total: 1, pageNumber: null });
    stopDictation();
    handleStop();
    try {
      const result = await extractTextFromPdf(pendingOcrFile, {
        allowRemoteOcr: true,
        onProgress: setOcrProgress,
      });
      setText(result.text);
      setPdfInfo({
        name: pendingOcrFile.name,
        pages: result.pageCount,
        ocrPages: result.ocrPageCount,
        usedRemoteOcr: result.usedRemoteOcr,
        remoteOcrPages: result.remoteOcrPageCount,
      });
      setPendingOcrFile(null);
      setError('');
    } catch (err) {
      setError(err.message || 'OCR could not process this PDF.');
    } finally {
      setPdfLoading(false);
      setOcrProgress(null);
    }
  };

  const cancelRemoteOcr = () => {
    setPendingOcrFile(null);
    setError('');
  };

  return (
    <WorkspaceLayout title="Read Aloud">
      <div className="max-w-5xl space-y-6">
        <PageHeader
          title="Read Aloud"
          description="Type, paste, or upload a PDF document to listen with customizable speech controls."
          actions={
            <>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf,.pdf"
                onChange={handlePdfUpload}
                className="sr-only"
                id="pdf-upload-input"
              />
              <Button
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                disabled={pdfLoading}
              >
                <Upload className="w-4 h-4" aria-hidden="true" />
                <span>Upload PDF</span>
              </Button>
            </>
          }
        />

        {!supported && (
          <div
            role="alert"
            className="surface-card rounded-2xl p-5 border-l-4 border-l-[#D97706] flex items-start gap-3"
          >
            <AlertCircle className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-sm">
              SpeechSynthesis is not supported in this browser. You can still extract and read PDF
              text here.
            </p>
          </div>
        )}

        {pendingOcrFile && (
          <section className="surface-card rounded-2xl p-5 space-y-3 border border-[var(--accent)]" aria-labelledby="scanned-pdf-ocr-heading">
            <h2 id="scanned-pdf-ocr-heading" className="font-semibold">Scanned pages detected</h2>
            <p className="text-sm text-[var(--text-secondary)]">
              {pendingOcrFile.name} contains pages without selectable text. You can keep the locally extracted text or run OCR. ACCESSIFY first tries browser OCR where supported; if it cannot read a scanned page, only that page image may be sent to the configured Vision AI service after this approval. The original PDF file is not uploaded. OCR is limited to 20 scanned pages per document.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button onClick={handleRemoteOcr} disabled={pdfLoading}>Run OCR on scanned pages</Button>
              <Button variant="outline" onClick={cancelRemoteOcr} disabled={pdfLoading}>Keep local text only</Button>
            </div>
          </section>
        )}

        {dictationPreview && (
          <p className="text-sm text-[var(--text-secondary)]" role="status" aria-live="polite">Hearing: {dictationPreview}</p>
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

        {pdfInfo && (
          <div className="surface-card rounded-xl px-4 py-3 flex items-center justify-between gap-3 text-sm">
            <div className="flex items-center gap-2.5">
              <FileText className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
              <span className="font-medium">{pdfInfo.name}</span>
              <span style={{ color: 'var(--text-secondary)' }}>({pdfInfo.pages} pages)</span>
            </div>
            <span className="text-xs font-medium text-[#16A34A]">{pdfInfo.ocrPages ? (pdfInfo.usedRemoteOcr ? `OCR complete (${pdfInfo.remoteOcrPages} page(s) sent to Vision AI)` : 'OCR completed in browser') : 'Processed locally'}</span>
          </div>
        )}

        {/* Playback Controls */}
        <section className="surface-card rounded-2xl p-6 space-y-5" aria-label="Speech controls">
          <div className="flex flex-wrap items-center gap-3">
            {playbackState !== 'playing' ? (
              <Button
                size="lg"
                onClick={handlePlay}
                disabled={!supported || !text.trim() || pdfLoading}
              >
                <Play className="w-5 h-5" aria-hidden="true" />
                <span>{playbackState === 'paused' ? 'Resume' : 'Play'}</span>
              </Button>
            ) : (
              <Button variant="secondary" size="lg" onClick={handlePause}>
                <Pause className="w-5 h-5" aria-hidden="true" />
                <span>Pause</span>
              </Button>
            )}

            <Button
              variant="outline"
              size="lg"
              onClick={handleStop}
              disabled={playbackState === 'idle'}
            >
              <Square className="w-4 h-4" aria-hidden="true" />
              <span>Stop</span>
            </Button>

            {dictationSupported && (
              <Button
                variant={dictating ? 'secondary' : 'outline'}
                size="lg"
                onClick={dictating ? stopDictation : startDictation}
                aria-pressed={dictating}
              >
                {dictating ? <MicOff className="w-4 h-4" aria-hidden="true" /> : <Mic className="w-4 h-4" aria-hidden="true" />}
                <span>{dictating ? 'Stop Dictation' : 'Dictate Text'}</span>
              </Button>
            )}

            <Button
              variant="ghost"
              size="lg"
              onClick={handleClear}
              disabled={!text && !pdfInfo && !pendingOcrFile}
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              <span>Clear</span>
            </Button>
          </div>

          <div className="grid sm:grid-cols-3 gap-4 pt-4 border-t border-[var(--border-color)]">
            <div>
              <label htmlFor="voice-select" className="block text-xs font-semibold mb-1.5">
                Voice
              </label>
              <select
                id="voice-select"
                value={selectedVoiceURI}
                onChange={(e) => setSelectedVoiceURI(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] text-sm"
              >
                <option value="">Default System Voice</option>
                {voices.map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI}>
                    {v.name} ({v.lang})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="speed-range" className="block text-xs font-semibold mb-1.5">
                Speech Speed: {rate.toFixed(1)}x
              </label>
              <input
                id="speed-range"
                type="range"
                min="0.5"
                max="2"
                step="0.1"
                value={rate}
                onChange={(e) => setRate(parseFloat(e.target.value))}
                className="w-full accent-[var(--accent)]"
              />
            </div>

            <div>
              <label htmlFor="reader-font-range" className="block text-xs font-semibold mb-1.5">
                Reader Font Size: {readerFontSize}px
              </label>
              <input
                id="reader-font-range"
                type="range"
                min="14"
                max="26"
                step="1"
                value={readerFontSize}
                onChange={(e) => setReaderFontSize(parseInt(e.target.value, 10))}
                className="w-full accent-[var(--accent)]"
              />
            </div>
          </div>

          {/* Reading Progress */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1.5">
                <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reading Progress</span>
              </span>
              <span>{progress}%</span>
            </div>
            <div
              className="w-full h-2 rounded-full bg-[var(--bg-muted)] overflow-hidden"
              role="progressbar"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full bg-[var(--accent)] transition-all duration-150"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </section>

        {/* Text Editor / Reader */}
        <section className="surface-card rounded-2xl p-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label htmlFor="read-aloud-textarea" className="text-sm font-semibold">
              Document Content
            </label>
            <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--text-secondary)]">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={comfortableWidth}
                  onChange={(e) => setComfortableWidth(e.target.checked)}
                  className="w-4 h-4 accent-[var(--accent)]"
                />
                <span>Narrow reading column</span>
              </label>
              <span>{wordCount} words</span>
              <span>{charCount} characters</span>
            </div>
          </div>

          {pdfLoading ? (
            <LoadingState message={ocrProgress ? `Running OCR on scanned page ${ocrProgress.pageNumber || ocrProgress.current} of ${ocrProgress.total}...` : "Extracting text from PDF..."} />
          ) : (
            <textarea
              id="read-aloud-textarea"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type or paste text here, or upload a PDF document above..."
              rows={12}
              style={{ fontSize: `${readerFontSize}px` }}
              className={`w-full p-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-primary)] leading-relaxed resize-y ${
                comfortableWidth ? 'max-w-2xl mx-auto block' : ''
              }`}
            />
          )}
        </section>
      </div>
    </WorkspaceLayout>
  );
}

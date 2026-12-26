import { useState, useRef, useEffect } from 'react';
import {
  Image as ImageIcon,
  Upload,
  Trash2,
  Sparkles,
  Volume2,
  Square,
  AlertCircle,
  Copy,
  Check,
} from 'lucide-react';
import { WorkspaceLayout } from '../components/WorkspaceLayout';
import { Button } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import { LoadingState } from '../components/LoadingState';
import { PageHeader } from '../components/PageHeader';
import { useAccessibility } from '../hooks/useAccessibility';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { explainImage, validateImageFile } from '../services/visionService';
import {
  isSpeechSynthesisSupported,
  speakText,
  stopSpeaking,
} from '../services/speechSynthesis';

export function ImageExplainer() {
  useDocumentTitle(
    'AI Image Explainer',
    'Upload educational images or diagrams to generate clear, accessible descriptions.'
  );
  const { preferences, recordToolUsage } = useAccessibility();
  const speechSupported = isSpeechSynthesisSupported();

  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [speaking, setSpeaking] = useState(false);
  const [copied, setCopied] = useState(false);

  const fileInputRef = useRef(null);
  const requestIdRef = useRef(0);
  const copyTimerRef = useRef(null);
  const hasExternalVisionApi = Boolean(import.meta.env.VITE_VISION_API_URL?.trim()) ||
    (typeof window !== 'undefined' && window.location.hostname.endsWith('.pages.dev'));

  useEffect(() => {
    recordToolUsage('image-explainer');
    return () => {
      requestIdRef.current += 1;
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
      stopSpeaking();
    };
  }, [recordToolUsage]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleFileSelect = (selectedFile) => {
    if (!selectedFile) return;
    const validationError = validateImageFile(selectedFile);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError('');
    setResult(null);
    stopSpeaking();
    setSpeaking(false);

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setFile(selectedFile);
    setPreviewUrl(URL.createObjectURL(selectedFile));
  };

  const handleRemoveImage = () => {
    requestIdRef.current += 1;
    setLoading(false);
    stopSpeaking();
    setSpeaking(false);
    setFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl('');
    setResult(null);
    setError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleExplain = async () => {
    if (!file) return;
    const currentRequestId = requestIdRef.current + 1;
    requestIdRef.current = currentRequestId;
    setError('');
    setLoading(true);
    setResult(null);

    try {
      const explanation = await explainImage(file);
      if (requestIdRef.current !== currentRequestId) return;
      setResult(explanation);
    } catch (err) {
      if (requestIdRef.current !== currentRequestId) return;
      setError(err.message || 'Unable to generate image explanation.');
    } finally {
      if (requestIdRef.current === currentRequestId) {
        setLoading(false);
      }
    }
  };

  const handleReadAloud = () => {
    if (!result || !speechSupported) return;
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }

    const combinedText = [
      result.description,
      result.simpleExplanation,
      result.visualDetails,
      result.detectedText ? `Detected text: ${result.detectedText}` : '',
    ]
      .filter(Boolean)
      .join('. ');

    speakText({
      text: combinedText,
      voiceURI: preferences.speechVoice,
      lang: preferences.speechLanguage,
      rate: preferences.speechRate,
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
      onError: () => setSpeaking(false),
    });
  };

  const handleCopyDescription = async () => {
    if (!result) return;
    const text = [
      result.description,
      result.simpleExplanation,
      result.visualDetails,
      result.detectedText ? `Detected text: ${result.detectedText}` : '',
    ]
      .filter(Boolean)
      .join('\n\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('Could not copy description to clipboard.');
    }
  };

  return (
    <WorkspaceLayout title="AI Image Explainer">
      <div className="max-w-5xl space-y-6">
        <PageHeader
          title="AI Image Explainer"
          description="Upload educational images, charts, or diagrams to receive clear, accessible descriptions."
        />

        <p className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 text-sm leading-relaxed text-[var(--text-secondary)]">
          Privacy note: your image is sent to the configured Vision AI service only after you select
          <strong className="text-[var(--text-primary)]"> Explain Image</strong> and only when that
          service is enabled. If it is unavailable, ACCESSIFY uses local image metadata analysis.
          Avoid uploading confidential images.
        </p>

        {error && (
          <div
            role="alert"
            className="surface-card rounded-xl p-4 border-l-4 border-l-[#DC2626] flex items-start gap-3"
          >
            <AlertCircle className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-sm">{error}</p>
          </div>
        )}

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Upload & Preview */}
          <section className="surface-card rounded-2xl p-6 space-y-4" aria-label="Image upload">
            <input
              ref={fileInputRef}
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              onChange={(e) => {
                handleFileSelect(e.target.files?.[0]);
                e.target.value = '';
              }}
              className="sr-only"
              id="image-upload-input"
            />

            {!previewUrl ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  handleFileSelect(e.dataTransfer.files?.[0]);
                }}
                className={`border-2 border-dashed rounded-2xl p-10 text-center transition-colors ${
                  isDragging
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                    : 'border-[var(--border-color)] bg-[var(--bg-primary)]'
                }`}
              >
                <Upload
                  className="w-10 h-10 mx-auto mb-3 text-[var(--accent)]"
                  aria-hidden="true"
                />
                <p className="font-semibold text-sm mb-1">Drag and drop an image here</p>
                <p className="text-xs mb-5" style={{ color: 'var(--text-secondary)' }}>
                  Supports JPG, JPEG, PNG, WEBP up to 10 MB
                </p>
                <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
                  <ImageIcon className="w-4 h-4" aria-hidden="true" />
                  <span>Choose Image</span>
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="rounded-xl overflow-hidden border border-[var(--border-color)] bg-[var(--bg-primary)]">
                  <img
                    src={previewUrl}
                    alt={file?.name ? `Uploaded preview: ${file.name}` : 'Uploaded image preview'}
                    className="w-full max-h-80 object-contain mx-auto"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-[var(--text-secondary)] truncate max-w-[200px]">
                    {file?.name}
                  </span>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm" onClick={handleRemoveImage}>
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                      <span>Remove</span>
                    </Button>
                    <Button size="sm" onClick={handleExplain} loading={loading}>
                      <Sparkles className="w-4 h-4" aria-hidden="true" />
                      <span>Explain Image</span>
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Explanation Output */}
          <section
            className="surface-card rounded-2xl p-6 flex flex-col justify-between"
            aria-label="Image explanation"
            aria-live="polite"
          >
            {loading ? (
              <LoadingState
                message={
                  hasExternalVisionApi
                    ? 'Analyzing image with Vision AI...'
                    : 'Analyzing image locally in your browser...'
                }
              />
            ) : !result ? (
              <EmptyState
                icon={Sparkles}
                title="No explanation generated yet"
                description="Upload an image and click Explain Image to generate a structured, accessible description."
              />
            ) : (
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-3 pb-3 border-b border-[var(--border-color)]">
                  <h2 className="font-semibold text-base">Image Explanation</h2>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={handleCopyDescription}>
                      {copied ? (
                        <Check className="w-4 h-4 text-[#16A34A]" aria-hidden="true" />
                      ) : (
                        <Copy className="w-4 h-4" aria-hidden="true" />
                      )}
                      <span>{copied ? 'Copied' : 'Copy'}</span>
                    </Button>
                    {speechSupported && (
                      <Button variant="outline" size="sm" onClick={handleReadAloud}>
                        {speaking ? (
                          <Square className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <Volume2 className="w-4 h-4" aria-hidden="true" />
                        )}
                        <span>{speaking ? 'Stop Reading' : 'Read Aloud'}</span>
                      </Button>
                    )}
                  </div>
                </div>

                {result.description && (
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1">
                      Description
                    </h3>
                    <p className="text-sm leading-relaxed">{result.description}</p>
                  </div>
                )}

                {result.simpleExplanation && (
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1">
                      Simple Explanation
                    </h3>
                    <p className="text-sm leading-relaxed">{result.simpleExplanation}</p>
                  </div>
                )}

                {result.mainObjects.length > 0 && (
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                      Main Objects
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {result.mainObjects.map((obj) => (
                        <span
                          key={obj}
                          className="text-xs px-2.5 py-1 rounded-full bg-[var(--bg-muted)] border border-[var(--border-color)]"
                        >
                          {obj}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {result.visualDetails && (
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1">
                      Important Visual Details
                    </h3>
                    <p className="text-sm leading-relaxed">{result.visualDetails}</p>
                  </div>
                )}

                {result.detectedText && (
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1">
                      Detected Text
                    </h3>
                    <p className="text-sm p-3 rounded-lg bg-[var(--bg-primary)] border border-[var(--border-color)]">
                      {result.detectedText}
                    </p>
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      </div>
    </WorkspaceLayout>
  );
}

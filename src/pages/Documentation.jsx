import { Link } from 'react-router-dom';
import { BookOpen, Mic, Volume2, Image as ImageIcon, BookOpenText, Settings, ArrowRight } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Button } from '../components/Button';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function Documentation() {
  useDocumentTitle(
    'Documentation',
    'Learn how to use ACCESSIFY captions, reading tools, image explanations, Learning Simplifier, and accessibility controls.'
  );

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Navbar />
      <main id="main-content" className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold mb-3 bg-[var(--accent-soft)] text-[var(--accent)]">
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            <span>Documentation</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">ACCESSIFY User Guide</h1>
          <p className="text-base mt-2" style={{ color: 'var(--text-secondary)' }}>
            Everything you need to know to use ACCESSIFY tools effectively.
          </p>
        </div>

        <section className="surface-card rounded-2xl p-6 space-y-3">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Mic className="w-5 h-5 text-[var(--accent)]" aria-hidden="true" />
            <span>1. Live Captions</span>
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Open Live Captions from the workspace, select your spoken language, and click{' '}
            <strong>Start Listening</strong>. Allow microphone access when prompted. You can pause,
            resume, enable timestamps or auto-scroll, copy the transcript, or download it as a{' '}
            <code>.txt</code> file. Works best in Chromium-based browsers (Chrome, Edge).
          </p>
        </section>

        <section className="surface-card rounded-2xl p-6 space-y-3">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Volume2 className="w-5 h-5 text-[var(--accent)]" aria-hidden="true" />
            <span>2. Read Aloud &amp; PDF Reader</span>
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Type or paste text, or upload a PDF. Selectable PDF text is extracted locally using PDF.js.
            Scanned pages can use browser OCR where supported; if that cannot read a page, you may
            explicitly approve sending only the rendered scanned-page images to the configured Vision
            AI service. The original PDF is not uploaded, and OCR is limited to 20 scanned pages.
            Adjust voice, speed, reader font size, and reading width.
          </p>
        </section>

        <section className="surface-card rounded-2xl p-6 space-y-3">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-[var(--accent)]" aria-hidden="true" />
            <span>3. AI Image Explainer</span>
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Drag and drop or select a JPG, JPEG, PNG, or WEBP image (up to 10 MB) and click{' '}
            <strong>Explain Image</strong>. When a Vision AI endpoint is configured, the selected image is sent to that server-side service
            for richer descriptions, OCR-style text extraction, and diagram explanations. If the
            service is disabled or unavailable, the app falls back to local image metadata and browser
            OCR where supported. Avoid uploading confidential images. You can copy descriptions or
            have them read aloud.
          </p>
        </section>

        <section className="surface-card rounded-2xl p-6 space-y-3">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <BookOpenText className="w-5 h-5 text-[var(--accent)]" aria-hidden="true" />
            <span>4. Learning Simplifier</span>
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Paste a study passage and choose Plain Language, Study Notes, or Key Points. Select
            Simplify to send the passage to the configured text AI endpoint. If AI is not enabled,
            ACCESSIFY uses a clearly labelled local quick-format fallback. Review the result against
            your original notes, especially for formulas, numbers, and technical definitions.
          </p>
        </section>

        <section className="surface-card rounded-2xl p-6 space-y-3">
          <h2 className="text-lg font-semibold">5. Voice Navigation &amp; Quick Communication</h2>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Activate Voice Navigation from the workspace toolbar to use spoken route and display
            commands. Microphone access starts only after you turn it on. The Quick Communication
            board offers English and Hindi phrases, custom text, copy, and optional browser speech
            output for text-based communication.
          </p>
        </section>

        <section className="surface-card rounded-2xl p-6 space-y-3">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Settings className="w-5 h-5 text-[var(--accent)]" aria-hidden="true" />
            <span>6. Accessibility Settings</span>
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Customize Light/Dark theme, High-Contrast mode, interface font size (Small to Extra
            Large), comfortable reading spacing, reduced motion, and default speech preferences.
            All settings are saved automatically in your browser.
          </p>
        </section>

        <div>
          <Link to="/dashboard">
            <Button>
              <span>Open Workspace</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Button>
          </Link>
        </div>
      </main>
    </div>
  );
}

import { Link } from 'react-router-dom';
import { BookOpen, Mic, Volume2, Image as ImageIcon, Settings, ArrowRight } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Button } from '../components/Button';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function Documentation() {
  useDocumentTitle(
    'Documentation',
    'Learn how to use ACCESSIFY Live Captions, Read Aloud, AI Image Explainer, and Accessibility Settings.'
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
            Type or paste any text, or click <strong>Upload PDF</strong> to extract text locally in
            your browser using PDF.js. Adjust the voice, speech speed (0.5x–2.0x), reader font size,
            and narrow reading column for comfortable listening and reading.
          </p>
        </section>

        <section className="surface-card rounded-2xl p-6 space-y-3">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-[var(--accent)]" aria-hidden="true" />
            <span>3. AI Image Explainer</span>
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Drag and drop or select a JPG, JPEG, PNG, or WEBP image (up to 10 MB) and click{' '}
            <strong>Explain Image</strong>. In default local mode, ACCESSIFY reports basic image
            properties such as dimensions, orientation and approximate colour/brightness; it does
            not identify objects, read text or interpret diagrams. If a custom
            <code> VITE_VISION_API_URL</code> backend is configured, the image is sent to that
            endpoint for richer processing. Review the endpoint's privacy terms before uploading
            an image.
          </p>
        </section>

        <section className="surface-card rounded-2xl p-6 space-y-3">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Settings className="w-5 h-5 text-[var(--accent)]" aria-hidden="true" />
            <span>4. Accessibility Settings</span>
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Customize Light/Dark theme, High-Contrast mode, interface font size (Small to Extra
            Large), comfortable reading spacing, reduced motion, and default speech preferences.
            All settings are saved automatically in your browser.
          </p>
        </section>

        <section className="surface-card rounded-2xl p-6 space-y-3">
          <h2 className="text-lg font-semibold">5. Privacy, files &amp; microphone use</h2>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            ACCESSIFY does not require an account. Some tools save preferences, study notes, lesson progress, emergency-card details or audit progress in this browser. PDF and TXT processing happens locally; default Image Explainer mode reports basic image properties. If a Vision AI endpoint is configured, the image is sent to that endpoint. Microphone-based speech recognition may use a browser-vendor service, depending on your browser. Avoid entering sensitive information on shared devices or sending confidential files to services you have not reviewed.
          </p>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Read the <Link className="underline text-[var(--accent)]" to="/privacy">Privacy Policy</Link> and <Link className="underline text-[var(--accent)]" to="/cookies">Cookies &amp; Browser Storage Notice</Link> for details and data-clearing guidance.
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

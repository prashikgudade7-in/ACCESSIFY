import { ShieldCheck } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function PrivacyPolicy() {
  useDocumentTitle(
    'Privacy Policy',
    'How ACCESSIFY handles your data, local PDF processing, speech recognition, and privacy.'
  );

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Navbar />
      <main id="main-content" className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold mb-3 bg-[var(--accent-soft)] text-[var(--accent)]">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>Privacy Policy</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Privacy Policy</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            Last updated: {new Date().getFullYear()}
          </p>
        </div>

        <section className="surface-card rounded-2xl p-6 space-y-4 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            1. Accounts and Personal Information
          </h2>
          <p>
            ACCESSIFY does not require registration or login. Avoid entering personal or confidential
            information into content you submit for analysis. Hosting providers may process standard
            request and security metadata when delivering the application.
          </p>

          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            2. Documents and Image Processing
          </h2>
          <p>
            Selectable PDF text is extracted locally in your browser using PDF.js. If scanned pages
            have no selectable text, Read Aloud offers an optional OCR action. It first tries browser
            OCR where supported; if that cannot read a page, only rendered images of scanned pages may
            be sent to the configured Vision AI endpoint after you approve OCR. The original PDF file
            is not uploaded. OCR is limited to 20 scanned pages per document. When you select Explain Image, that image is also sent to the deployment&apos;s
            configured Vision AI endpoint if the service is enabled. The service may process images
            using Cloudflare Workers AI. If Vision AI is unavailable, image analysis falls back to
            basic local metadata and browser OCR only where supported. Do not submit sensitive or
            confidential content unless you are comfortable with the configured service processing it.
          </p>

          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            3. Microphone &amp; Speech Services
          </h2>
          <p>
            Live Captions uses your browser&apos;s built-in Web Speech API only when you click
            Start Listening and grant microphone permission. Audio is handled by your browser&apos;s
            speech recognition provider, which may process audio according to that provider&apos;s privacy
            terms. ACCESSIFY does not record or store microphone audio.
          </p>

          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            4. Local Preferences
          </h2>
          <p>
            Your display and speech preferences are stored locally in your browser&apos;s{' '}
            <code>localStorage</code> so they persist across visits. Recent-tool history uses
            <code>sessionStorage</code> and is limited to the current browser session.
          </p>
        </section>
      </main>
    </div>
  );
}

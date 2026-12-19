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
            1. No Account or Personal Data Collection
          </h2>
          <p>
            ACCESSIFY does not require registration, login, or personal information. We do not
            collect, sell, or share your personal data.
          </p>

          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            2. Local Document &amp; Image Processing
          </h2>
          <p>
            PDF documents uploaded to Read Aloud are processed locally in your browser using PDF.js
            and are never uploaded to external servers. Image analysis in AI Image Explainer runs
            locally in your browser unless you explicitly configure a custom Vision AI endpoint.
          </p>

          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            3. Microphone &amp; Speech Services
          </h2>
          <p>
            Live Captions uses your browser&apos;s built-in Web Speech API only when you click
            Start Listening and grant microphone permission. Audio is handled by your browser&apos;s
            speech recognition provider.
          </p>

          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            4. Local Preferences
          </h2>
          <p>
            Your display and speech preferences are stored locally in your browser&apos;s{' '}
            <code>localStorage</code> so they persist across visits.
          </p>
        </section>
      </main>
    </div>
  );
}

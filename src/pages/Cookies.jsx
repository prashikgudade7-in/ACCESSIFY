import { Cookie } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function Cookies() {
  useDocumentTitle(
    'Cookies Policy',
    'Information about cookies and browser storage used by ACCESSIFY.'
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
            <Cookie className="w-4 h-4" aria-hidden="true" />
            <span>Cookies &amp; Storage</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Cookies Policy</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            Last updated: {new Date().getFullYear()}
          </p>
        </div>

        <section className="surface-card rounded-2xl p-6 space-y-4 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            No Tracking or Advertising Cookies
          </h2>
          <p>
            ACCESSIFY does not use advertising, analytics, or third-party tracking cookies.
          </p>

          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            Essential Browser Storage
          </h2>
          <p>
            We use browser <code>localStorage</code> (<code>accessify_preferences_v1</code>) solely
            to remember your accessibility settings—such as theme, high-contrast mode, font size,
            and speech rate—and <code>sessionStorage</code> (<code>accessify_recent_tools_v1</code>)
            to show recently used tools during your current session.
          </p>

          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            Managing Your Storage
          </h2>
          <p>
            You can reset your preferences anytime from Accessibility Settings or clear your
            browser&apos;s site data.
          </p>
        </section>
      </main>
    </div>
  );
}

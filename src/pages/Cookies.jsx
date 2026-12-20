import { Cookie } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function Cookies() {
  useDocumentTitle(
    'Cookies & Browser Storage',
    'What ACCESSIFY stores in your browser and how third-party services may use cookies.'
  );

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <Navbar />
      <main id="main-content" className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold mb-3 bg-[var(--accent-soft)] text-[var(--accent)]">
            <Cookie className="w-4 h-4" aria-hidden="true" />
            <span>Cookies &amp; Browser Storage</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Cookies &amp; Browser Storage Notice</h1>
          <p className="text-sm mt-2" style={{ color: 'var(--text-secondary)' }}>Last updated: 20 December 2026</p>
        </div>

        <section className="surface-card rounded-2xl p-6 space-y-3 text-sm leading-relaxed">
          <h2 className="text-base font-semibold">1. Cookies used by ACCESSIFY</h2>
          <p>The current ACCESSIFY frontend does not intentionally create or read first-party cookies for sign-in, advertising or analytics. It does not include an in-app advertising or analytics cookie feature. This statement describes the app code, not every service involved in hosting or viewing the website.</p>

          <h2 className="text-base font-semibold pt-2">2. Browser storage (not cookies)</h2>
          <p>ACCESSIFY uses browser storage APIs. <code>localStorage</code> keeps selected information after the browser is closed, until it is cleared. <code>sessionStorage</code> is used for recently used tools and normally lasts for the current browser tab session. These are different from cookies, although both are forms of browser-side storage.</p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Accessibility preferences: theme, contrast, text size, spacing, motion and speech settings.</li>
            <li>Study Companion: saved title, study material and notes when you choose Save.</li>
            <li>Sign Language Studio: lesson completion progress.</li>
            <li>Emergency Identity Card: the profile you choose to save, including any optional contact details.</li>
            <li>Accessibility Audit Centre: your locally saved manual checklist progress.</li>
            <li>Recently used tools: session-only navigation history.</li>
          </ul>

          <h2 className="text-base font-semibold pt-2">3. Third-party and hosting storage</h2>
          <p>The site loads a font from Google Fonts and is delivered by a hosting provider. Your browser may receive cookies or other storage from third-party or infrastructure services depending on the deployed configuration. ACCESSIFY does not control those providers' cookies, logs or storage. Consult the relevant provider policies for details. No third-party analytics or advertising integration is intentionally included in the current frontend.</p>

          <h2 className="text-base font-semibold pt-2">4. How to manage or clear data</h2>
          <ul className="list-disc pl-5 space-y-1">
            <li>Use the Reset Defaults control in Accessibility Settings to reset accessibility preferences.</li>
            <li>Use each feature's clear/reset control to remove its saved content where available.</li>
            <li>Use your browser's site-data controls to remove ACCESSIFY local and session storage. This can also remove saved workspaces and preferences.</li>
            <li>Browser settings can also block or clear cookies and third-party storage, although some external services may then behave differently.</li>
          </ul>

          <h2 className="text-base font-semibold pt-2">5. No cookie-consent banner at present</h2>
          <p>The current frontend does not set a non-essential first-party cookie that requires an in-app preference control, so it does not show a cookie-consent banner. This should be reviewed if analytics, advertising, embedded media, authentication or other cookie-using services are added, or if the hosting configuration changes.</p>

          <p className="pt-2">For information about microphone processing, file uploads and other data handling, read the <Link className="underline text-[var(--accent)]" to="/privacy">Privacy Policy</Link>.</p>
        </section>
      </main>
    </div>
  );
}

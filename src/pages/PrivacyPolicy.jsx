import { ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function PrivacyPolicy() {
  useDocumentTitle(
    'Privacy Policy',
    'How ACCESSIFY handles browser storage, uploaded files, speech services and optional external processing.'
  );

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <Navbar />
      <main id="main-content" className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold mb-3 bg-[var(--accent-soft)] text-[var(--accent)]">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>Privacy &amp; Data Use</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Privacy Policy</h1>
          <p className="text-sm mt-2" style={{ color: 'var(--text-secondary)' }}>Last updated: 20 December 2026</p>
          <p className="text-sm mt-3 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            This policy describes the current ACCESSIFY web app. It is a product-level explanation, not a guarantee about services operated by your browser, hosting provider or any optional service you configure.
          </p>
        </div>

        <section className="surface-card rounded-2xl p-6 space-y-3 text-sm leading-relaxed">
          <h2 className="text-base font-semibold">1. Accounts and information we ask for</h2>
          <p>ACCESSIFY currently has no account registration or sign-in. The app does not ask you to create an account. Some tools let you enter information yourself, including an emergency card name, communication preferences, accessibility requirements and optional trusted-contact details. Treat these as private information, especially on a shared device.</p>

          <h2 className="text-base font-semibold pt-2">2. Information stored in your browser</h2>
          <p>Some features save data in browser storage on the device and browser you are using. Current examples include accessibility preferences (<code>accessify_preferences_v1</code>), recent tools for the current session (<code>accessify_recent_tools_v1</code>), study material and notes (<code>accessify_study_companion_v1</code>), sign-language lesson progress (<code>accessify_sign_learning_progress_v1</code>), the emergency identity card, and the accessibility audit checklist. These entries are not automatically synced to another device by ACCESSIFY.</p>
          <p>Live Captions, Visual Talk and ACCESSIFY CONNECT keep their working transcripts in page memory and do not intentionally save them to ACCESSIFY browser storage. You can clear or reset feature data using the relevant controls where available, or clear this site's storage through your browser settings. Clearing browser data may remove saved preferences and workspaces.</p>

          <h2 className="text-base font-semibold pt-2">3. Files and image processing</h2>
          <p>PDF text extraction and Smart Document Reader processing use PDF.js in your browser. TXT files and study material are read in the browser. In the default Image Explainer mode, the browser reads the selected image to calculate basic properties; this local mode does not identify objects, read image text or interpret diagrams. If a deployment administrator configures <code>VITE_VISION_API_URL</code>, the selected image is sent to that configured endpoint for processing. Review that endpoint's privacy terms before using it. Do not upload confidential documents or images unless you trust the configured service.</p>

          <h2 className="text-base font-semibold pt-2">4. Microphone and speech recognition</h2>
          <p>Microphone-based recognition starts only after you activate a listening control and grant browser permission. ACCESSIFY uses the browser's Web Speech API. Depending on the browser and its provider, audio or speech data may be processed by a browser-vendor service, potentially outside your device. ACCESSIFY does not control that provider's processing, retention or privacy practices. Check your browser provider's policy and microphone permissions. Text-to-speech uses the browser SpeechSynthesis API and available system/browser voices.</p>

          <h2 className="text-base font-semibold pt-2">5. Hosting, network requests and third parties</h2>
          <p>The deployed site is served by its hosting provider. The site also loads the Inter typeface from Google Fonts. Hosting, network, security and font providers may receive technical request information such as IP address, browser details and requested resources under their own policies. The hosting provider may maintain operational or security logs. ACCESSIFY's app code does not provide an account database or its own analytics service, but this does not mean the infrastructure or optional services used to deliver a deployment collect no technical data.</p>

          <h2 className="text-base font-semibold pt-2">6. Sharing and sale</h2>
          <p>ACCESSIFY does not provide a feature that sells personal information or automatically shares your emergency card, notes or transcripts with other users. Information may leave the browser when you use browser-vendor speech recognition, a configured Vision AI endpoint, external learning links, or the hosting and font services described above. Those providers act under their own terms.</p>

          <h2 className="text-base font-semibold pt-2">7. Your choices and safety</h2>
          <ul className="list-disc pl-5 space-y-1">
            <li>Do not enter information you would not want someone with access to this device to see.</li>
            <li>Use the clear/reset controls in a feature, or clear ACCESSIFY site data in browser settings.</li>
            <li>Review and revoke microphone permission in your browser settings when it is no longer needed.</li>
            <li>Before using an optional AI endpoint, check who operates it and how it handles uploaded images.</li>
            <li>On a shared device, close the app and clear locally saved sensitive information when appropriate.</li>
          </ul>

          <h2 className="text-base font-semibold pt-2">8. Children, changes and contact</h2>
          <p>ACCESSIFY is designed as an accessibility tool and does not require users to submit an age or create an account. If this policy changes, the revised version will be published on this page with an updated date. This project page does not currently publish a dedicated privacy contact address; do not send sensitive information through an unverified channel.</p>

          <h2 className="text-base font-semibold pt-2">9. Related information</h2>
          <p>See the <Link className="underline text-[var(--accent)]" to="/cookies">Cookies &amp; Browser Storage notice</Link> for more detail about browser storage and cookies.</p>
        </section>
      </main>
    </div>
  );
}

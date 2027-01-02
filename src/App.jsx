import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import { AccessibilityProvider } from './context/AccessibilityContext';
import { LoadingState } from './components/LoadingState';

const Landing = lazy(() => import('./pages/Landing').then((m) => ({ default: m.Landing })));
const Dashboard = lazy(() => import('./pages/Dashboard').then((m) => ({ default: m.Dashboard })));
const Captions = lazy(() => import('./pages/Captions').then((m) => ({ default: m.Captions })));
const ReadAloud = lazy(() => import('./pages/ReadAloud').then((m) => ({ default: m.ReadAloud })));
const ImageExplainer = lazy(() =>
  import('./pages/ImageExplainer').then((m) => ({ default: m.ImageExplainer }))
);
const LearningSimplifier = lazy(() =>
  import('./pages/LearningSimplifier').then((m) => ({ default: m.LearningSimplifier }))
);

const VisualTalk = lazy(() => import('./pages/VisualTalk').then((m) => ({ default: m.VisualTalk })));
const SignLanguageStudio = lazy(() => import('./pages/SignLanguageStudio').then((m) => ({ default: m.SignLanguageStudio })));
const StudyCompanion = lazy(() => import('./pages/StudyCompanion').then((m) => ({ default: m.StudyCompanion })));
const SmartDocumentReader = lazy(() => import('./pages/SmartDocumentReader').then((m) => ({ default: m.SmartDocumentReader })));
const EmergencyIdentityCard = lazy(() => import('./pages/EmergencyIdentityCard').then((m) => ({ default: m.EmergencyIdentityCard })));
const EmergencyHelpAlarm = lazy(() => import('./pages/EmergencyHelpAlarm').then((m) => ({ default: m.EmergencyHelpAlarm })));
const AccessifyConnect = lazy(() => import('./pages/AccessifyConnect').then((m) => ({ default: m.AccessifyConnect })));
const AccessibilityAudit = lazy(() => import('./pages/AccessibilityAudit').then((m) => ({ default: m.AccessibilityAudit })));

const Settings = lazy(() => import('./pages/Settings').then((m) => ({ default: m.Settings })));
const About = lazy(() => import('./pages/About').then((m) => ({ default: m.About })));
const Documentation = lazy(() =>
  import('./pages/Documentation').then((m) => ({ default: m.Documentation }))
);
const PrivacyPolicy = lazy(() =>
  import('./pages/PrivacyPolicy').then((m) => ({ default: m.PrivacyPolicy }))
);
const Cookies = lazy(() => import('./pages/Cookies').then((m) => ({ default: m.Cookies })));
const NotFound = lazy(() => import('./pages/NotFound').then((m) => ({ default: m.NotFound })));

export default function App() {
  return (
    <AccessibilityProvider>
      <BrowserRouter>
        <Suspense
          fallback={
            <div className="min-h-screen flex items-center justify-center bg-[var(--bg-primary)]">
              <LoadingState message="Loading ACCESSIFY..." />
            </div>
          }
        >
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/captions" element={<Captions />} />
            <Route path="/read-aloud" element={<ReadAloud />} />
            <Route path="/image-explainer" element={<ImageExplainer />} />
            <Route path="/simplifier" element={<LearningSimplifier />} />
            <Route path="/visual-talk" element={<VisualTalk />} />
            <Route path="/sign-language" element={<SignLanguageStudio />} />
            <Route path="/study-companion" element={<StudyCompanion />} />
            <Route path="/smart-reader" element={<SmartDocumentReader />} />
            <Route path="/emergency-card" element={<EmergencyIdentityCard />} />
            <Route path="/help-alarm" element={<EmergencyHelpAlarm />} />
            <Route path="/connect" element={<AccessifyConnect />} />
            <Route path="/accessibility-audit" element={<AccessibilityAudit />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/about" element={<About />} />
            <Route path="/docs" element={<Documentation />} />
            <Route path="/privacy" element={<PrivacyPolicy />} />
            <Route path="/cookies" element={<Cookies />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
        <Analytics />
      </BrowserRouter>
    </AccessibilityProvider>
  );
}

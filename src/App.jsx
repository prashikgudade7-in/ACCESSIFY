import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AccessibilityProvider } from './context/AccessibilityContext';
import { LoadingState } from './components/LoadingState';

const Landing = lazy(() => import('./pages/Landing').then((m) => ({ default: m.Landing })));
const Dashboard = lazy(() => import('./pages/Dashboard').then((m) => ({ default: m.Dashboard })));
const Captions = lazy(() => import('./pages/Captions').then((m) => ({ default: m.Captions })));
const ReadAloud = lazy(() => import('./pages/ReadAloud').then((m) => ({ default: m.ReadAloud })));
const ImageExplainer = lazy(() =>
  import('./pages/ImageExplainer').then((m) => ({ default: m.ImageExplainer }))
);
const Settings = lazy(() => import('./pages/Settings').then((m) => ({ default: m.Settings })));
const About = lazy(() => import('./pages/About').then((m) => ({ default: m.About })));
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
            <Route path="/settings" element={<Settings />} />
            <Route path="/about" element={<About />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AccessibilityProvider>
  );
}

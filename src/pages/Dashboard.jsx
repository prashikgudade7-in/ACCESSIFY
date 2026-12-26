import { memo } from 'react';
import { Link } from 'react-router-dom';
import {
  Mic,
  Volume2,
  Image as ImageIcon,
  BookOpenText,
  MessageSquareText,
  Hand,
  BookOpen,
  FileText,
  ShieldCheck,
  Siren,
  Radio,
  ClipboardCheck,
  Settings,
  Keyboard,
  Clock,
  Lightbulb,
} from 'lucide-react';
import { WorkspaceLayout } from '../components/WorkspaceLayout';
import { FeatureCard } from '../components/FeatureCard';
import { Button } from '../components/Button';
import { PageHeader } from '../components/PageHeader';
import { OnboardingGuide } from '../components/OnboardingGuide';
import { VisualAlert } from '../components/VisualAlert';
import { QuickCommunication } from '../components/QuickCommunication';
import { useAccessibility } from '../hooks/useAccessibility';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const TOOL_MAP = {
  captions: { label: 'Live Captions', to: '/captions', icon: Mic },
  'read-aloud': { label: 'Read Aloud', to: '/read-aloud', icon: Volume2 },
  'image-explainer': { label: 'AI Image Explainer', to: '/image-explainer', icon: ImageIcon },
  simplifier: { label: 'Learning Simplifier', to: '/simplifier', icon: BookOpenText },
  'visual-talk': { label: 'Visual Talk', to: '/visual-talk', icon: MessageSquareText },
  'sign-language': { label: 'Sign Language Studio', to: '/sign-language', icon: Hand },
  'study-companion': { label: 'Study Companion', to: '/study-companion', icon: BookOpen },
  'smart-reader': { label: 'Smart Document Reader', to: '/smart-reader', icon: FileText },
  'emergency-card': { label: 'Emergency Identity Card', to: '/emergency-card', icon: ShieldCheck },
  'help-alarm': { label: 'Emergency Help Alarm', to: '/help-alarm', icon: Siren },
  connect: { label: 'ACCESSIFY CONNECT', to: '/connect', icon: Radio },
  'accessibility-audit': { label: 'Accessibility Audit Centre', to: '/accessibility-audit', icon: ClipboardCheck },
};

function DashboardContent() {
  useDocumentTitle(
    'Workspace Dashboard',
    'Choose captions, reading assistance, image understanding, or educational text simplification in ACCESSIFY.'
  );
  const { recentTools, preferences, updatePreference } = useAccessibility();

  const speechRecSupported =
    typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);
  const speechSynthSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  return (
    <WorkspaceLayout title="Dashboard">
      <div className="space-y-8">
        {/* Header */}
        <PageHeader
          title="Your Accessibility Workspace"
          description="Choose the way you want to experience information."
          actions={
            <Link to="/settings">
              <Button variant="outline" size="sm">
                <Settings className="w-4 h-4" aria-hidden="true" />
                <span>Accessibility Settings</span>
              </Button>
            </Link>
          }
        />

        <OnboardingGuide />

        {/* Main Tool Cards */}
        <section aria-labelledby="tools-heading">
          <h2 id="tools-heading" className="sr-only">
            Accessibility Tools
          </h2>
          <div className="dashboard-tool-grid grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5 xl:gap-6">
            <FeatureCard
              icon={Mic}
              title="Live Captions"
              description="Convert spoken lectures and conversations into real-time readable text."
              to="/captions"
              actionLabel="Start Captions"
              status={
                speechRecSupported
                  ? 'Browser speech recognition ready'
                  : 'Not supported in this browser'
              }
            />

            <FeatureCard
              icon={Volume2}
              title="Read Aloud"
              description="Listen to typed text, pasted articles, or uploaded PDF documents with adjustable speed."
              to="/read-aloud"
              actionLabel="Open Reader"
              status={
                speechSynthSupported
                  ? 'Text-to-speech ready'
                  : 'SpeechSynthesis unavailable'
              }
            />

            <FeatureCard
              icon={ImageIcon}
              title="AI Image Explainer"
              description="Upload educational images or diagrams to generate clear, accessible descriptions."
              to="/image-explainer"
              actionLabel="Explain Image"
              status="Supports JPG, PNG, WEBP"
            />
            <FeatureCard
              icon={BookOpenText}
              title="Learning Simplifier"
              description="Turn dense educational passages into plain-language explanations, study notes, or key ideas."
              to="/simplifier"
              actionLabel="Simplify Text"
              status="AI or local quick format"
            />
            <FeatureCard icon={MessageSquareText} title="Visual Talk" description="Communicate with large on-screen text, speech recognition, and spoken messages." to="/visual-talk" actionLabel="Open Visual Talk" status="Speech and text communication" />
            <FeatureCard icon={Hand} title="Sign Language Studio" description="Explore sign-language learning tracks and practice accessible communication." to="/sign-language" actionLabel="Start Learning" status="ISL and ASL learning tracks" />
            <FeatureCard icon={BookOpen} title="Study Companion" description="Read learning material, listen to content, and keep personal study notes locally." to="/study-companion" actionLabel="Open Study Companion" status="Local study workspace" />
            <FeatureCard icon={FileText} title="Smart Document Reader" description="Open PDF and text documents, search extracted content, navigate pages, and listen aloud." to="/smart-reader" actionLabel="Open Document Reader" status="Local document processing" />
            <FeatureCard icon={ShieldCheck} title="Emergency Identity Card" description="Prepare an optional communication and accessibility information card for situations where explaining needs is difficult." to="/emergency-card" actionLabel="Create Card" status="Stored locally on this device" />
            <FeatureCard icon={Siren} title="Emergency Help Alarm" description="Use a manually activated on-screen and audible alert to signal nearby people. Not an emergency service." to="/help-alarm" actionLabel="Open Help Alarm" status="Manual activation and stop controls" />
            <FeatureCard icon={Radio} title="ACCESSIFY CONNECT" description="Use quick phrases, large text, speech recognition, and speech output for face-to-face communication." to="/connect" actionLabel="Open CONNECT" status="Speech and text communication" />
            <FeatureCard icon={ClipboardCheck} title="Accessibility Audit Centre" description="Review browser capabilities, accessibility settings, and a practical keyboard and visual checklist." to="/accessibility-audit" actionLabel="Run Self-Check" status="Self-assessment, not certification" />
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          <QuickCommunication />
          <VisualAlert />
        </div>

        {/* Secondary Workspace Sections */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
          {/* Recently Used Tools */}
          <section className="surface-card rounded-2xl p-6" aria-labelledby="recent-heading">
            <div className="flex items-center gap-2 mb-4">
              <Clock className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
              <h2 id="recent-heading" className="font-semibold text-base">
                Recently Used (This Session)
              </h2>
            </div>
            {recentTools.length === 0 ? (
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                No tools opened yet in this session. Select any tool above to get started.
              </p>
            ) : (
              <ul className="space-y-2">
                {recentTools.map((id) => {
                  const tool = TOOL_MAP[id];
                  if (!tool) return null;
                  const Icon = tool.icon;
                  return (
                    <li key={id}>
                      <Link
                        to={tool.to}
                        className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-[var(--bg-muted)] transition-colors text-sm font-medium"
                      >
                        <Icon className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                        <span>{tool.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* Quick Accessibility Shortcuts */}
          <section className="surface-card rounded-2xl p-6" aria-labelledby="shortcuts-heading">
            <div className="flex items-center gap-2 mb-4">
              <Keyboard className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
              <h2 id="shortcuts-heading" className="font-semibold text-base">
                Quick Display Controls
              </h2>
            </div>
            <div className="space-y-3">
              <label className="flex items-center justify-between gap-3 text-sm cursor-pointer">
                <span>High Contrast Mode</span>
                <input
                  type="checkbox"
                  checked={preferences.highContrast}
                  onChange={(e) => updatePreference('highContrast', e.target.checked)}
                  className="w-4 h-4 accent-[var(--accent)]"
                />
              </label>
              <label className="flex items-center justify-between gap-3 text-sm cursor-pointer">
                <span>Dark Theme</span>
                <input
                  type="checkbox"
                  checked={preferences.theme === 'dark'}
                  onChange={(e) =>
                    updatePreference('theme', e.target.checked ? 'dark' : 'light')
                  }
                  className="w-4 h-4 accent-[var(--accent)]"
                />
              </label>
              <label className="flex items-center justify-between gap-3 text-sm cursor-pointer">
                <span>Reduced Motion</span>
                <input
                  type="checkbox"
                  checked={preferences.reducedMotion}
                  onChange={(e) => updatePreference('reducedMotion', e.target.checked)}
                  className="w-4 h-4 accent-[var(--accent)]"
                />
              </label>
            </div>
          </section>

          {/* Helpful Usage Tips */}
          <section className="surface-card rounded-2xl p-6" aria-labelledby="tips-heading">
            <div className="flex items-center gap-2 mb-4">
              <Lightbulb className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
              <h2 id="tips-heading" className="font-semibold text-base">
                Helpful Tips
              </h2>
            </div>
            <ul className="space-y-2.5 text-sm" style={{ color: 'var(--text-secondary)' }}>
              <li>Use Tab and Shift+Tab to navigate all controls with your keyboard.</li>
              <li>Selectable PDF text stays in your browser; scanned-page OCR is optional and requires approval.</li>
              <li>Voice navigation and captions request microphone access only after you start them.</li>
            </ul>
          </section>
        </div>
      </div>
    </WorkspaceLayout>
  );
}

export const Dashboard = memo(DashboardContent);

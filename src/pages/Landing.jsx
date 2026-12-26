import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Mic,
  Volume2,
  Image as ImageIcon,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Keyboard,
  Eye,
  Sparkles,
  BookOpen,
  Accessibility,
  MessageSquareText,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Button } from '../components/Button';
import { FeatureCard } from '../components/FeatureCard';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function Landing() {
  const location = useLocation();

  useDocumentTitle(
    'Accessibility Without Boundaries',
    'ACCESSIFY brings live captions, read-aloud, accessible image understanding, voice navigation, and quick communication into one learning workspace.'
  );

  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace('#', '');
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [location.hash]);
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Navbar />

      <main id="main-content" className="flex-1">
        {/* Hero Section */}
        <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 border-b border-[var(--border-color)] bg-[var(--bg-surface)]">
          <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold mb-6 border border-[var(--border-color)] bg-[var(--accent-soft)] text-[var(--accent)]">
                <Accessibility className="w-4 h-4" aria-hidden="true" />
                <span>Accessibility Without Boundaries</span>
              </div>

              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight mb-6">
                Technology That Understands Every Ability.
              </h1>

              <p
                className="text-lg leading-relaxed mb-8 max-w-xl"
                style={{ color: 'var(--text-secondary)' }}
              >
                Experience a more inclusive digital world with AI-powered captions, intelligent
                reading assistance, and accessible image descriptions.
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <Link to="/dashboard">
                  <Button size="lg">
                    <span>Explore ACCESSIFY</span>
                    <ArrowRight className="w-5 h-5" aria-hidden="true" />
                  </Button>
                </Link>
                <a href="#features">
                  <Button variant="outline" size="lg">
                    <span>Discover Our Features</span>
                  </Button>
                </a>
              </div>
            </div>

            {/* Product Preview */}
            <div
              className="surface-card rounded-2xl p-6 shadow-sm"
              aria-label="ACCESSIFY workspace preview"
            >
              <div className="flex items-center justify-between pb-4 mb-5 border-b border-[var(--border-color)]">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[#EF4444]" aria-hidden="true" />
                  <span className="w-3 h-3 rounded-full bg-[#F59E0B]" aria-hidden="true" />
                  <span className="w-3 h-3 rounded-full bg-[#10B981]" aria-hidden="true" />
                </div>
                <span className="text-xs font-medium text-[var(--text-secondary)]">
                  ACCESSIFY Workspace
                </span>
              </div>

              <div className="space-y-4">
                <div className="p-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] flex items-start gap-4">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                    style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                  >
                    <Mic className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold text-sm">Live Captions</p>
                      <span className="text-xs font-medium text-[#16A34A]">Real-time</span>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">
                      “Today we will explore how neural networks process visual information...”
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] flex items-start gap-4">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                    style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                  >
                    <Volume2 className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold text-sm">Read Aloud &amp; PDF Reader</p>
                      <span className="text-xs font-medium text-[var(--accent)]">1.0x Speed</span>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">
                      Extract text from PDFs locally and listen with customizable voices.
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] flex items-start gap-4">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                    style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                  >
                    <ImageIcon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold text-sm">AI Image Explainer</p>
                      <span className="text-xs font-medium text-[var(--text-secondary)]">
                        Vision AI
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">
                      Clear, structured descriptions of diagrams, charts, and educational visuals.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="max-w-2xl mb-12">
              <h2 className="text-3xl font-bold tracking-tight mb-3">
                Essential Accessibility Tools in One Place
              </h2>
              <p className="text-base" style={{ color: 'var(--text-secondary)' }}>
                Designed for students, educators, and anyone who benefits from flexible ways to
                read, listen, and understand digital content.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              <FeatureCard
                icon={Mic}
                title="LIVE CAPTIONS"
                description="Convert spoken words into readable text in real time. Follow lectures, discussions, and meetings with clear transcripts."
                to="/captions"
                actionLabel="Open Live Captions"
                badge="Web Speech API"
              />
              <FeatureCard
                icon={Volume2}
                title="READ ALOUD"
                description="Transform written content and PDF documents into spoken audio with play, pause, resume, and adjustable reading speed."
                to="/read-aloud"
                actionLabel="Open Read Aloud"
                badge="SpeechSynthesis + PDF.js"
              />
              <FeatureCard
                icon={ImageIcon}
                title="AI IMAGE EXPLAINER"
                description="Turn educational images and diagrams into meaningful, easy-to-understand descriptions that can also be read aloud."
                to="/image-explainer"
                actionLabel="Open Image Explainer"
                badge="Vision AI"
              />
              <FeatureCard
                icon={MessageSquareText}
                title="QUICK COMMUNICATION"
                description="Choose English or Hindi phrases, write a custom message, copy it, or let your device speak it aloud."
                to="/dashboard"
                actionLabel="Open Communication Board"
                badge="Text + Speech"
              />
              <FeatureCard
                icon={Accessibility}
                title="VOICE NAVIGATION"
                description="Move between workspace tools and adjust display preferences with opt-in spoken commands."
                to="/dashboard"
                actionLabel="Explore Voice Navigation"
                badge="Hands-free Controls"
              />
              <FeatureCard
                icon={BookOpen}
                title="LEARNING SIMPLIFIER"
                description="Turn dense study passages into clearer language, structured notes, and key ideas."
                to="/simplifier"
                actionLabel="Simplify Learning Content"
                badge="AI + Local Fallback"
              />
            </div>
          </div>
        </section>

        {/* Why Accessibility Matters */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 border-y border-[var(--border-color)] bg-[var(--bg-surface)]">
          <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-10 items-center">
            <div>
              <h2 className="text-3xl font-bold tracking-tight mb-4">Why Accessibility Matters</h2>
              <p className="text-base mb-6" style={{ color: 'var(--text-secondary)' }}>
                Digital learning materials often create unintended barriers. Spoken lectures without
                captions, dense PDFs, and complex diagrams can exclude learners who process
                information differently.
              </p>
              <ul className="space-y-3">
                {[
                  'Supports students with hearing, visual, and reading difficulties.',
                  'Helps audio-first learners absorb long documents comfortably.',
                  'Keeps selectable PDF text in your browser; scanned-page OCR is optional and requires approval before any page image is sent to a configured service.',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm">
                    <CheckCircle2
                      className="w-5 h-5 shrink-0 mt-0.5 text-[#16A34A]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              {[
                {
                  icon: Keyboard,
                  title: 'Keyboard First',
                  text: 'Every control is reachable and operable without a mouse.',
                },
                {
                  icon: Eye,
                  title: 'High Contrast',
                  text: 'Switchable high-contrast and dark modes for visual comfort.',
                },
                {
                  icon: BookOpen,
                  title: 'Readable Type',
                  text: 'Adjustable font scaling and comfortable line spacing.',
                },
                {
                  icon: ShieldCheck,
                  title: 'WCAG 2.2 Guided',
                  text: 'Built around Perceivable, Operable, Understandable, and Robust.',
                },
              ].map((card) => {
                const Icon = card.icon;
                return (
                  <div key={card.title} className="surface-card rounded-xl p-5">
                    <Icon
                      className="w-5 h-5 mb-3"
                      style={{ color: 'var(--accent)' }}
                      aria-hidden="true"
                    />
                    <h3 className="font-semibold text-sm mb-1">{card.title}</h3>
                    <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      {card.text}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="text-3xl font-bold tracking-tight mb-3">How ACCESSIFY Works</h2>
              <p className="text-base" style={{ color: 'var(--text-secondary)' }}>
                Start using any accessibility tool in seconds—no account or setup required.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {[
                {
                  step: '01',
                  title: 'Choose Your Tool',
                  description:
                    'Open the workspace and choose Live Captions, Read Aloud, Image Explainer, Learning Simplifier, Quick Communication, or Voice Navigation.',
                },
                {
                  step: '02',
                  title: 'Provide Your Content',
                  description:
                    'Speak into your microphone, paste text or upload a PDF, or drop an educational image.',
                },
                {
                  step: '03',
                  title: 'Customize Your Experience',
                  description:
                    'Adjust font size, contrast, speech speed, and voices to match your preferences.',
                },
              ].map((item) => (
                <div key={item.step} className="surface-card rounded-2xl p-6">
                  <span
                    className="inline-block text-xs font-bold px-2.5 py-1 rounded-md mb-4"
                    style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                  >
                    Step {item.step}
                  </span>
                  <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Frequently Asked Questions */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 border-t border-[var(--border-color)]">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl font-bold tracking-tight text-center mb-8">
              Frequently Asked Questions
            </h2>
            <div className="space-y-4">
              {[
                {
                  q: 'Do I need an account to use ACCESSIFY?',
                  a: 'No. All accessibility tools are available immediately without signing up or creating an account.',
                },
                {
                  q: 'Are my PDF documents uploaded to a server?',
                  a: 'Selectable PDF text is extracted locally. For scanned pages, browser OCR is tried where supported. If it cannot read a page, you can approve sending only that rendered page image to the configured Vision AI service; the original PDF is not uploaded.',
                },
                {
                  q: 'Which browsers support Live Captions?',
                  a: 'Live Captions uses the Web Speech API, which works best in Chromium-based browsers such as Google Chrome and Microsoft Edge with microphone permission.',
                },
                {
                  q: 'Does image understanding use a remote service?',
                  a: 'When a Vision AI endpoint is enabled, the selected image is sent to that server-side service for analysis. If it is disabled, ACCESSIFY falls back to local image metadata and browser OCR where supported. Avoid submitting confidential images.',
                },
                {
                  q: 'Can I navigate using my voice?',
                  a: 'Yes. Activate Voice Navigation from the workspace toolbar. Microphone access starts only after you turn it on, and commands use your selected speech language.',
                },
                {
                  q: 'Can I customize font size and contrast?',
                  a: 'Yes. Visit Accessibility Settings to adjust font scaling, high-contrast mode, dark theme, reading spacing, and reduced motion.',
                },
              ].map((faq) => (
                <details
                  key={faq.q}
                  className="surface-card rounded-xl p-5 group"
                >
                  <summary className="font-semibold text-sm cursor-pointer list-none flex items-center justify-between gap-4">
                    <span>{faq.q}</span>
                    <span className="text-[var(--accent)] text-lg leading-none">+</span>
                  </summary>
                  <p className="text-sm mt-3 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {faq.a}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 border-t border-[var(--border-color)] bg-[var(--bg-surface)]">
          <div className="max-w-3xl mx-auto text-center">
            <Sparkles
              className="w-8 h-8 mx-auto mb-4"
              style={{ color: 'var(--accent)' }}
              aria-hidden="true"
            />
            <h2 className="text-3xl font-bold tracking-tight mb-4">
              Ready to Make Learning More Inclusive?
            </h2>
            <p className="text-base mb-8" style={{ color: 'var(--text-secondary)' }}>
              Launch the ACCESSIFY workspace for Live Captions, Read Aloud, Image Explainer, Voice Navigation,
              and Quick Communication.
            </p>
            <Link to="/dashboard">
              <Button size="lg">
                <span>Launch ACCESSIFY Workspace</span>
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--border-color)] py-8 px-4 sm:px-6 lg:px-8 bg-[var(--bg-primary)]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[var(--text-secondary)]">
          <div className="flex items-center gap-2 font-semibold text-[var(--text-primary)]">
            <Accessibility className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
            <span>ACCESSIFY</span>
            <span className="font-normal text-[var(--text-secondary)]">
              — © {new Date().getFullYear()} Accessibility Without Boundaries
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <Link to="/dashboard" className="hover:text-[var(--text-primary)]">
              Workspace
            </Link>
            <Link to="/captions" className="hover:text-[var(--text-primary)]">
              Live Captions
            </Link>
            <Link to="/read-aloud" className="hover:text-[var(--text-primary)]">
              Read Aloud
            </Link>
            <Link to="/image-explainer" className="hover:text-[var(--text-primary)]">
              Image Explainer
            </Link>
            <Link to="/settings" className="hover:text-[var(--text-primary)]">
              Settings
            </Link>
            <Link to="/about" className="hover:text-[var(--text-primary)]">
              About
            </Link>
            <Link to="/docs" className="hover:text-[var(--text-primary)]">
              Documentation
            </Link>
            <Link to="/privacy" className="hover:text-[var(--text-primary)]">
              Privacy Policy
            </Link>
            <Link to="/cookies" className="hover:text-[var(--text-primary)]">
              Cookies
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

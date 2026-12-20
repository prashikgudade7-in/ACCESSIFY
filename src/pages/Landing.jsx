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
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Button } from '../components/Button';
import { FeatureCard } from '../components/FeatureCard';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function Landing() {
  const location = useLocation();

  useDocumentTitle(
    'Accessibility Without Boundaries',
    'Accessibility and communication tools for digital learning, including captions, reading support, and image assistance.'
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

  useEffect(() => {
    const faqData = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'Do I need an account to use ACCESSIFY?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'No. All accessibility tools are available immediately without signing up or creating an account.',
          },
        },
        {
          '@type': 'Question',
          name: 'Are my PDF documents uploaded to a server?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'No. PDF text extraction runs locally in your browser using PDF.js, keeping your documents private.',
          },
        },
        {
          '@type': 'Question',
          name: 'Which browsers support Live Captions?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Live Captions uses the Web Speech API, which works best in Chromium-based browsers such as Google Chrome and Microsoft Edge with microphone permission.',
          },
        },
        {
          '@type': 'Question',
          name: 'Can I customize font size and contrast?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes. Visit Accessibility Settings to adjust font scaling, high-contrast mode, dark theme, reading spacing, and reduced motion.',
          },
        },
      ],
    };
    let script = document.querySelector('script[data-accessify-faq-schema]');
    if (!script) {
      script = document.createElement('script');
      script.type = 'application/ld+json';
      script.dataset.accessifyFaqSchema = 'true';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(faqData);
    return () => script?.remove();
  }, []);
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Navbar />

      <main id="main-content" className="flex-1">
        {/* Hero Section */}
        <section className="pt-6 sm:pt-8 pb-16 sm:pb-24 px-4 sm:px-6 lg:px-8 border-b border-[var(--border-color)] bg-[var(--bg-surface)]">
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
                Experience a more inclusive digital world with live speech captions, flexible reading
                assistance, communication tools, and image support.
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
                      <p className="font-semibold text-sm">Image Explainer</p>
                      <span className="text-xs font-medium text-[var(--text-secondary)]">
                        Vision AI
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">
                      Basic image properties locally, with richer descriptions when a Vision AI endpoint is configured.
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
                title="IMAGE EXPLAINER"
                description="Inspect basic image properties locally, or use a configured Vision AI endpoint for richer image descriptions."
                to="/image-explainer"
                actionLabel="Open Image Explainer"
                badge="Optional Vision AI endpoint"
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
                  'Keeps PDF processing private right inside your browser.',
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
                  text: 'Keyboard navigation is supported across the workspace; verify each page and control during testing.',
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
                  title: 'Accessibility Principles',
                  text: 'Informed by the principles of perceivable, operable, understandable and robust content.',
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
                    'Open the workspace and choose from communication, reading, captioning, and image-support tools.',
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
                  a: 'No. PDF text extraction runs locally in your browser using PDF.js, keeping your documents private.',
                },
                {
                  q: 'Which browsers support Live Captions?',
                  a: 'Live Captions uses the Web Speech API, which works best in Chromium-based browsers such as Google Chrome and Microsoft Edge with microphone permission.',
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
              Launch the ACCESSIFY workspace and explore tools for communication, reading, captions, and image support.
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

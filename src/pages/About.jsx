import { Link } from 'react-router-dom';
import { Accessibility, ShieldCheck, Mic, Volume2, Image as ImageIcon, BookOpenText, ArrowRight } from 'lucide-react';
import { WorkspaceLayout } from '../components/WorkspaceLayout';
import { Button } from '../components/Button';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function About() {
  useDocumentTitle(
    'About',
    'Learn about ACCESSIFY, its WCAG 2.2 guided design, and privacy-first accessibility tools.'
  );
  return (
    <WorkspaceLayout title="About ACCESSIFY">
      <div className="max-w-4xl space-y-8">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold mb-3 bg-[var(--accent-soft)] text-[var(--accent)]">
            <Accessibility className="w-4 h-4" aria-hidden="true" />
            <span>About ACCESSIFY</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Making Digital Learning Accessible to Everyone
          </h1>
          <p className="text-base mt-2 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            ACCESSIFY is an AI-powered accessibility web application designed to reduce barriers
            between people and digital information by combining speech technologies, AI-powered
            image understanding, and inclusive interface design.
          </p>
        </div>

        <section className="surface-card rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[var(--accent)]" aria-hidden="true" />
            <span>WCAG 2.2 Guided Design</span>
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Every page in ACCESSIFY is built around the four WCAG 2.2 principles: Perceivable,
            Operable, Understandable, and Robust. You can customize font scaling, high-contrast
            mode, dark theme, comfortable reading spacing, and reduced motion at any time.
          </p>
        </section>

        <section className="grid sm:grid-cols-3 gap-4">
          <div className="surface-card rounded-xl p-5">
            <Mic className="w-5 h-5 text-[var(--accent)] mb-3" aria-hidden="true" />
            <h3 className="font-semibold text-sm mb-1">Live Captions</h3>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              Uses the browser Web Speech API for real-time speech-to-text transcription.
            </p>
          </div>
          <div className="surface-card rounded-xl p-5">
            <Volume2 className="w-5 h-5 text-[var(--accent)] mb-3" aria-hidden="true" />
            <h3 className="font-semibold text-sm mb-1">Read Aloud</h3>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              Uses SpeechSynthesis API and PDF.js to read typed text and local PDFs aloud.
            </p>
          </div>
          <div className="surface-card rounded-xl p-5">
            <ImageIcon className="w-5 h-5 text-[var(--accent)] mb-3" aria-hidden="true" />
            <h3 className="font-semibold text-sm mb-1">AI Image Explainer</h3>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              Uses local image metadata and browser OCR when hosted Vision AI is unavailable; a configured
              server-side Vision AI endpoint can provide richer descriptions and diagram explanations.
            </p>
          </div>
        </section>

        <section className="surface-card rounded-2xl p-6 space-y-3">
          <h2 className="font-semibold flex items-center gap-2">
            <BookOpenText className="w-5 h-5 text-[var(--accent)]" aria-hidden="true" />
            Learning Simplifier
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Converts study passages into plain-language rewrites, notes, or key points. Hosted AI
            is optional; a clearly labelled local formatting fallback remains available.
          </p>
        </section>

        <section className="surface-card rounded-2xl p-6 space-y-3">
          <h2 className="font-semibold">Communication and Navigation Support</h2>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            The workspace includes optional voice navigation and a Quick Communication board with
            English and Hindi phrase presets, custom messages, copy, and browser speech output.
            Voice recognition starts only after you activate it.
          </p>
        </section>

        <div className="surface-card rounded-2xl p-6 border-l-4 border-l-[var(--warning)]">
          <h2 className="text-sm font-semibold mb-1">Important Note</h2>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            ACCESSIFY is an accessibility support tool, not a replacement for professional assistive
            technology or human support. Browser speech recognition availability varies by browser
            and operating system.
          </p>
        </div>

        <div>
          <Link to="/dashboard">
            <Button>
              <span>Return to Workspace</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Button>
          </Link>
        </div>
      </div>
    </WorkspaceLayout>
  );
}

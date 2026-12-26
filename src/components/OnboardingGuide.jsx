import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, X } from 'lucide-react';
import { Button } from './Button';

const STORAGE_KEY = 'accessify_onboarding_complete_v1';

export function OnboardingGuide() {
  const [visible, setVisible] = useState(() => {
    try { return localStorage.getItem(STORAGE_KEY) !== 'true'; }
    catch { return true; }
  });

  const dismiss = () => {
    setVisible(false);
    try { localStorage.setItem(STORAGE_KEY, 'true'); } catch { /* storage may be disabled */ }
  };

  if (!visible) return null;

  return (
    <section className="surface-card rounded-2xl p-5 sm:p-6 space-y-4" aria-labelledby="onboarding-title">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">Getting started</p>
          <h2 id="onboarding-title" className="text-xl font-bold mt-1">Make ACCESSIFY work your way</h2>
          <p className="text-sm mt-1 text-[var(--text-secondary)]">Choose a tool, grant only the permissions it needs, and adjust accessibility preferences whenever you want.</p>
        </div>
        <button type="button" onClick={dismiss} className="p-2 rounded-lg hover:bg-[var(--bg-muted)]" aria-label="Dismiss getting started guide">
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>
      <ol className="grid sm:grid-cols-3 gap-3">
        <li className="rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] p-4">
          <span className="text-xs font-bold text-[var(--accent)]">01</span>
          <h3 className="font-semibold mt-1">Choose a tool</h3>
          <p className="text-xs text-[var(--text-secondary)] mt-1">Caption speech, listen to text, or describe an image.</p>
        </li>
        <li className="rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] p-4">
          <span className="text-xs font-bold text-[var(--accent)]">02</span>
          <h3 className="font-semibold mt-1">Allow access when needed</h3>
          <p className="text-xs text-[var(--text-secondary)] mt-1">Microphone access is requested only when you start a voice feature.</p>
        </li>
        <li className="rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] p-4">
          <span className="text-xs font-bold text-[var(--accent)]">03</span>
          <h3 className="font-semibold mt-1">Personalize access</h3>
          <p className="text-xs text-[var(--text-secondary)] mt-1">Set contrast, text size, spacing, speech language, and motion preferences.</p>
        </li>
      </ol>
      <div className="flex flex-wrap items-center gap-3">
        <Link to="/captions" className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-3 py-2 text-sm font-semibold text-white hover:bg-[var(--accent-hover)] focus-visible:outline-3 focus-visible:outline-offset-3">Try Live Captions</Link>
        <Link to="/settings" className="inline-flex items-center justify-center rounded-lg border border-[var(--border-color)] px-3 py-2 text-sm font-medium hover:bg-[var(--bg-muted)] focus-visible:outline-3 focus-visible:outline-offset-3">Accessibility settings</Link>
        <Button size="sm" variant="ghost" onClick={dismiss}><CheckCircle2 className="w-4 h-4" aria-hidden="true" /><span>Got it</span></Button>
      </div>
    </section>
  );
}

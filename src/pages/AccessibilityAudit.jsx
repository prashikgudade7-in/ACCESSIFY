import { useEffect, useState } from 'react';
import { ClipboardCheck, Eye, Volume2, Contrast, RotateCcw, CircleHelp } from 'lucide-react';
import { WorkspaceLayout } from '../components/WorkspaceLayout';
import { PageHeader } from '../components/PageHeader';
import { Button } from '../components/Button';
import { useAccessibility } from '../hooks/useAccessibility';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const STORAGE_KEY = 'accessify_audit_checklist_v1';
const CHECKS = [
  { id: 'tab', label: 'Tab moves focus through interactive controls in a logical order.' },
  { id: 'shift-tab', label: 'Shift + Tab moves focus backwards without getting trapped.' },
  { id: 'activate', label: 'Enter or Space activates the focused link, button or checkbox.' },
  { id: 'escape', label: 'Escape closes dialogs or menus when they are open.' },
  { id: 'focus', label: 'The focused control is always visibly highlighted.' },
  { id: 'zoom', label: 'At 200% zoom, important content and controls remain usable.' },
  { id: 'contrast', label: 'Text and controls are readable against their backgrounds.' },
  { id: 'labels', label: 'Form fields and controls have clear accessible names.' },
];

function readChecklist() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  } catch { return {}; }
}

export function AccessibilityAudit() {
  useDocumentTitle('Accessibility Audit Centre', 'Review accessibility preferences, browser capabilities and manual checks.');
  const { preferences } = useAccessibility();
  const [completed, setCompleted] = useState(readChecklist);
  const speechRecognition = typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);
  const speechSynthesis = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const done = CHECKS.filter((item) => completed[item.id]).length;

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(completed)); } catch { /* Storage may be unavailable. */ }
  }, [completed]);

  const toggle = (id) => setCompleted((current) => ({ ...current, [id]: !current[id] }));
  const reset = () => {
    setCompleted({});
    try { localStorage.removeItem(STORAGE_KEY); } catch { /* Storage may be unavailable. */ }
  };

  const Status = ({ label, value }) => <div className="flex items-start justify-between gap-4 py-3 border-b border-[var(--border-color)] last:border-0"><span className="text-sm">{label}</span><span className="text-sm font-semibold text-right">{value}</span></div>;

  return <WorkspaceLayout title="Accessibility Audit">
    <div className="max-w-5xl space-y-6">
      <PageHeader title="Accessibility Audit Centre" description="Review your current setup and complete practical checks. This is a self-assessment aid, not an automated WCAG audit or certification." />
      <section className="surface-card rounded-2xl p-5 sm:p-6" aria-labelledby="settings-status">
        <div className="flex items-center gap-2 mb-2"><Eye className="w-5 h-5 text-[var(--accent)]" aria-hidden="true"/><h2 id="settings-status" className="text-lg font-semibold">Current accessibility settings</h2></div>
        <p className="text-sm text-[var(--text-secondary)] mb-3">Detected from this ACCESSIFY session. These values do not prove that every page or third-party tool is accessible. Checklist progress is self-reported, not independently verified.</p>
        <Status label="Color theme" value={preferences.theme === 'dark' ? 'Dark' : 'Light'} />
        <Status label="High-contrast mode" value={preferences.highContrast ? 'Enabled' : 'Disabled'} />
        <Status label="Interface text size" value={{sm:'Small',md:'Medium',lg:'Large',xl:'Extra large'}[preferences.fontSize] || preferences.fontSize} />
        <Status label="Comfortable reading spacing" value={preferences.comfortableSpacing ? 'Enabled' : 'Disabled'} />
        <Status label="Reduced motion" value={preferences.reducedMotion ? 'Enabled' : 'Disabled'} />
      </section>

      <section className="surface-card rounded-2xl p-5 sm:p-6" aria-labelledby="browser-status">
        <div className="flex items-center gap-2 mb-2"><Volume2 className="w-5 h-5 text-[var(--accent)]" aria-hidden="true"/><h2 id="browser-status" className="text-lg font-semibold">Browser capability detection</h2></div>
        <p className="text-sm text-[var(--text-secondary)] mb-3">Only API availability is checked. No microphone is started and no permission prompt is requested.</p>
        <Status label="Text-to-speech (SpeechSynthesis)" value={speechSynthesis ? 'Browser API available' : 'Browser API unavailable'} />
        <Status label="Speech recognition" value={speechRecognition ? 'Browser API available' : 'Browser API unavailable'} />
        <p className="text-xs text-[var(--text-secondary)] mt-3">Availability does not guarantee language support, accuracy, offline operation or compatibility on every device.</p>
      </section>

      <section className="surface-card rounded-2xl p-5 sm:p-6 space-y-4" aria-labelledby="manual-checks">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2"><ClipboardCheck className="w-5 h-5 text-[var(--accent)]" aria-hidden="true"/><h2 id="manual-checks" className="text-lg font-semibold">Manual accessibility checklist</h2></div>
          <span className="text-sm font-semibold" role="status" aria-live="polite">{done} of {CHECKS.length} self-reported checks marked complete ({Math.round(done / CHECKS.length * 100)}%)</span>
        </div>
        <div className="h-2 rounded-full bg-[var(--bg-muted)] overflow-hidden" role="progressbar" aria-label="Manual checklist progress" aria-valuemin="0" aria-valuemax={CHECKS.length} aria-valuenow={done}><div className="h-full bg-[var(--accent)] transition-[width]" style={{ width: `${done / CHECKS.length * 100}%` }} /></div>
        <div className="space-y-3">{CHECKS.map((item) => <label key={item.id} className="flex items-start gap-3 rounded-xl border border-[var(--border-color)] p-3 cursor-pointer"><input type="checkbox" checked={!!completed[item.id]} onChange={() => toggle(item.id)} className="mt-1 w-5 h-5 shrink-0 accent-[var(--accent)]"/><span className="text-sm leading-relaxed">{item.label}</span></label>)}</div>
        <div className="flex justify-end"><Button variant="outline" size="sm" onClick={reset}><RotateCcw className="w-4 h-4" aria-hidden="true"/>Reset checklist</Button></div>
      </section>

      <section className="surface-card rounded-2xl p-5 sm:p-6 space-y-3" aria-labelledby="contrast-guide">
        <div className="flex items-center gap-2"><Contrast className="w-5 h-5 text-[var(--accent)]" aria-hidden="true"/><h2 id="contrast-guide" className="text-lg font-semibold">Contrast and visual review</h2></div>
        <p className="text-sm text-[var(--text-secondary)]">Needs manual check: this page does not calculate color-contrast ratios or scan the application. Review text, icons, borders, focus indicators, error messages and disabled controls in both light and dark themes. Do not rely on color alone to communicate meaning.</p>
        <div className="flex items-start gap-2 text-sm"><CircleHelp className="w-4 h-4 mt-0.5 shrink-0 text-[var(--accent)]" aria-hidden="true"/><span>For a more complete review, test with keyboard-only navigation, browser zoom and the assistive technology used by the intended audience.</span></div>
      </section>
    </div>
  </WorkspaceLayout>;
}

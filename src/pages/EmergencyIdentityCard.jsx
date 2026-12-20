import { useEffect, useRef, useState } from 'react';
import { Copy, Eye, EyeOff, Save, ShieldCheck, Trash2, Maximize2, X } from 'lucide-react';
import { WorkspaceLayout } from '../components/WorkspaceLayout';
import { PageHeader } from '../components/PageHeader';
import { Button } from '../components/Button';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const STORAGE_KEY = 'accessify_emergency_identity_v1';
const EMPTY = { name: '', preferredName: '', communication: 'Text / written communication', accessibilityNeeds: '', emergencyMessage: '', contactName: '', contactPhone: '' };

export function EmergencyIdentityCard() {
  useDocumentTitle('Emergency Identity Card', 'Create a private, locally stored emergency communication card.');
  const [profile, setProfile] = useState(EMPTY);
  const [loaded, setLoaded] = useState(false);
  const [visible, setVisible] = useState(false);
  const [displayMode, setDisplayMode] = useState(false);
  const [status, setStatus] = useState('');
  const dialogRef = useRef(null);
  const closeButtonRef = useRef(null);
  useEffect(() => {
    try { const saved = localStorage.getItem(STORAGE_KEY); if (saved) setProfile({ ...EMPTY, ...JSON.parse(saved) }); }
    catch { setStatus('Saved information could not be read in this browser.'); }
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!displayMode) return;
    const previousFocus = document.activeElement;
    const focusableSelector = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    const closeButton = dialogRef.current?.querySelector('button');
    closeButton?.focus();
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setDisplayMode(false);
        return;
      }
      if (event.key !== 'Tab' || !dialogRef.current) return;
      const focusable = [...dialogRef.current.querySelectorAll(focusableSelector)].filter((el) => el.getClientRects().length > 0);
      if (!focusable.length) { event.preventDefault(); return; }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || !dialogRef.current.contains(document.activeElement))) {
        event.preventDefault(); last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !dialogRef.current.contains(document.activeElement))) {
        event.preventDefault(); first.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus();
    };
  }, [displayMode]);
  const update = (key, value) => setProfile((current) => ({ ...current, [key]: value }));
  const save = () => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(profile)); setStatus('Emergency card saved on this device.'); }
    catch { setStatus('Unable to save. Check browser storage settings.'); }
  };
  const clear = () => {
    if (!window.confirm('Delete the emergency card saved in this browser?')) return;
    localStorage.removeItem(STORAGE_KEY); setProfile(EMPTY); setVisible(false); setDisplayMode(false); setStatus('Saved emergency card cleared from this browser.');
  };
  const cardText = [
    'ACCESSIFY — EMERGENCY INFORMATION',
    profile.name && `Name: ${profile.name}`,
    profile.preferredName && `Preferred name: ${profile.preferredName}`,
    `Preferred communication: ${profile.communication}`,
    profile.accessibilityNeeds && `Accessibility requirements: ${profile.accessibilityNeeds}`,
    profile.emergencyMessage && `Message: ${profile.emergencyMessage}`,
    profile.contactName && `Emergency contact: ${profile.contactName}${profile.contactPhone ? ` (${profile.contactPhone})` : ''}`,
  ].filter(Boolean).join('\n');
  const copyCard = async () => {
    try { await navigator.clipboard.writeText(cardText); setStatus('Emergency card copied.'); }
    catch { setStatus('Clipboard access is unavailable. You can select and copy the displayed card.'); }
  };
  if (!loaded) return <WorkspaceLayout title="Emergency Card"><p>Loading your card…</p></WorkspaceLayout>;
  return (
    <WorkspaceLayout title="Emergency Card">
      <div className="space-y-7">
        <PageHeader title="Emergency Identity Card" description="Prepare a short communication card that can help explain your accessibility needs in an unfamiliar or stressful situation." />
        <div className="surface-card rounded-2xl p-4 sm:p-5 flex gap-3 items-start">
          <ShieldCheck className="w-6 h-6 shrink-0 text-[var(--accent)]" aria-hidden="true" />
          <div className="text-sm" style={{ color: 'var(--text-secondary)' }}><p className="font-semibold" style={{ color: 'var(--text-primary)' }}>Private by default</p><p>Information is stored only in this browser on this device. It is not sent to ACCESSIFY servers. Avoid adding passwords, identity numbers, or details you do not want someone nearby to see. This card does not contact emergency services.</p></div>
        </div>
        <section className="surface-card rounded-2xl p-5 sm:p-6 space-y-5" aria-labelledby="profile-heading">
          <h2 id="profile-heading" className="text-lg font-semibold">Your information</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <label className="text-sm font-medium space-y-1.5">Name<input value={profile.name} onChange={(e) => update('name', e.target.value)} maxLength={80} autoComplete="name" className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] p-3" /></label>
            <label className="text-sm font-medium space-y-1.5">Preferred name (optional)<input value={profile.preferredName} onChange={(e) => update('preferredName', e.target.value)} maxLength={80} className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] p-3" /></label>
            <label className="text-sm font-medium space-y-1.5 sm:col-span-2">Preferred communication<select value={profile.communication} onChange={(e) => update('communication', e.target.value)} className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] p-3"><option>Text / written communication</option><option>Speak slowly and clearly</option><option>Sign language</option><option>Speech-to-text</option><option>Text-to-speech</option><option>Communication board / pictures</option><option>Other — see notes below</option></select></label>
            <label className="text-sm font-medium space-y-1.5 sm:col-span-2">Accessibility requirements<textarea value={profile.accessibilityNeeds} onChange={(e) => update('accessibilityNeeds', e.target.value)} maxLength={700} rows={3} placeholder="For example: Please face me when speaking; I communicate by writing; please describe important visual information." className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] p-3" /></label>
            <label className="text-sm font-medium space-y-1.5 sm:col-span-2">Message to show in an emergency<textarea value={profile.emergencyMessage} onChange={(e) => update('emergencyMessage', e.target.value)} maxLength={500} rows={3} placeholder="For example: I may need extra time to communicate. Please use short written sentences and help me contact my trusted person." className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] p-3" /></label>
          </div>
        </section>
        <section className="surface-card rounded-2xl p-5 sm:p-6 space-y-4" aria-labelledby="contact-heading">
          <h2 id="contact-heading" className="text-lg font-semibold">Optional emergency contact</h2>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Only add a contact if you have permission to share their details.</p>
          <div className="grid sm:grid-cols-2 gap-4">
            <label className="text-sm font-medium space-y-1.5">Contact name<input value={profile.contactName} onChange={(e) => update('contactName', e.target.value)} maxLength={80} autoComplete="off" className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] p-3" /></label>
            <label className="text-sm font-medium space-y-1.5">Contact phone<input type="tel" value={profile.contactPhone} onChange={(e) => update('contactPhone', e.target.value)} maxLength={30} autoComplete="off" className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] p-3" /></label>
          </div>
        </section>
        <div className="flex flex-wrap gap-3">
          <Button onClick={save}><Save className="w-4 h-4" aria-hidden="true" />Save on this device</Button>
          <Button variant="outline" onClick={() => setVisible((v) => !v)}>{visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}{visible ? 'Hide card' : 'Preview card'}</Button>
          <Button variant="outline" onClick={() => { setVisible(true); setDisplayMode(true); }} disabled={!profile.name.trim() && !profile.preferredName.trim() && !profile.emergencyMessage.trim()}><Maximize2 className="w-4 h-4" />Show large card</Button>
          <Button variant="outline" onClick={clear}><Trash2 className="w-4 h-4" aria-hidden="true" />Clear saved card</Button>
        </div>
        {visible && <section className="rounded-2xl border-2 border-[var(--accent)] bg-[var(--bg-surface)] p-5 sm:p-7 space-y-4" aria-labelledby="preview-heading"><div className="flex flex-wrap items-center justify-between gap-3"><h2 id="preview-heading" className="text-xl font-bold">Emergency information</h2><Button size="sm" variant="outline" onClick={copyCard}><Copy className="w-4 h-4" />Copy card</Button></div><div className="space-y-3 text-lg sm:text-xl" aria-live="polite"><p className="font-semibold">{profile.preferredName || profile.name || 'Name not provided'}</p><p><strong>Communication:</strong> {profile.communication}</p>{profile.accessibilityNeeds && <p><strong>Accessibility needs:</strong> {profile.accessibilityNeeds}</p>}{profile.emergencyMessage && <p className="font-semibold">{profile.emergencyMessage}</p>}{profile.contactName && <p><strong>Contact:</strong> {profile.contactName}{profile.contactPhone ? ` — ${profile.contactPhone}` : ''}</p>}</div><p className="text-xs" style={{ color: 'var(--text-secondary)' }}>This is user-provided information. Please confirm details with the person when possible.</p></section>}
        {displayMode && <div ref={dialogRef} className="fixed inset-0 z-[100] overflow-y-auto bg-[var(--bg-primary)] p-4 sm:p-8" role="dialog" aria-modal="true" aria-labelledby="large-card-heading" tabIndex={-1}>
          <div className="mx-auto flex min-h-full max-w-4xl flex-col justify-center gap-6">
            <div className="flex items-center justify-between gap-4"><p className="text-sm font-semibold text-[var(--text-secondary)]">ACCESSIFY · EMERGENCY COMMUNICATION CARD</p><Button variant="outline" onClick={() => setDisplayMode(false)}><X className="w-4 h-4" />Close · Esc</Button></div>
            <section className="rounded-3xl border-4 border-[var(--accent)] bg-[var(--bg-surface)] p-6 sm:p-10 space-y-6">
              <h2 id="large-card-heading" className="text-2xl sm:text-4xl font-extrabold">I MAY NEED COMMUNICATION SUPPORT</h2>
              <p className="text-3xl sm:text-5xl font-bold break-words">{profile.preferredName || profile.name || 'Name not provided'}</p>
              <p className="text-xl sm:text-3xl break-words"><strong>Preferred communication:</strong><br />{profile.communication}</p>
              {profile.accessibilityNeeds && <p className="text-lg sm:text-2xl whitespace-pre-wrap break-words"><strong>Support I need:</strong><br />{profile.accessibilityNeeds}</p>}
              {profile.emergencyMessage && <p className="rounded-2xl bg-[var(--accent-soft)] p-5 text-xl sm:text-3xl font-semibold whitespace-pre-wrap break-words">{profile.emergencyMessage}</p>}
              {profile.contactName && <p className="text-lg sm:text-2xl break-words"><strong>Trusted contact:</strong> {profile.contactName}{profile.contactPhone ? ' · ' + profile.contactPhone : ''}</p>}
            </section>
            <p className="text-center text-sm text-[var(--text-secondary)]">This card displays information you entered. It does not contact emergency services.</p>
          </div>
        </div>}
        {status && <p role="status" aria-live="polite" className="text-sm" style={{ color: 'var(--text-secondary)' }}>{status}</p>}
      </div>
    </WorkspaceLayout>
  );
}
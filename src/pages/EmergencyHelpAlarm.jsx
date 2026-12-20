import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, BellRing, CircleStop, ShieldAlert, Volume2 } from 'lucide-react';
import { WorkspaceLayout } from '../components/WorkspaceLayout';
import { PageHeader } from '../components/PageHeader';
import { Button } from '../components/Button';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function EmergencyHelpAlarm() {
  useDocumentTitle('Emergency Help Alarm', 'User-controlled audible and visual help alert.');
  const [active, setActive] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [delay, setDelay] = useState('0');
  const [message, setMessage] = useState('I need help. Please approach me and ask how you can assist.');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [vibrationEnabled, setVibrationEnabled] = useState(true);
  const [status, setStatus] = useState('Alarm is off.');
  const audioRef = useRef(null);
  const timerRef = useRef(null);
  const toneRef = useRef(null);
  const stop = () => {
    window.clearInterval(timerRef.current); window.clearInterval(toneRef.current); window.clearInterval(audioRef.current?.vibrationTimer);
    timerRef.current = null; toneRef.current = null;
    if (audioRef.current?.oscillator) { try { audioRef.current.oscillator.stop(); } catch {} }
    if (audioRef.current?.context) audioRef.current.context.close().catch(() => {});
    audioRef.current = null;
    if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(0);
    setActive(false); setCountdown(0); setStatus('Alarm stopped.');
  };
  const startSound = () => {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) { setStatus('Audio is not supported in this browser. The visual alert remains available.'); return; }
    const context = new AudioContextClass();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = 'square'; oscillator.frequency.value = 880; gain.gain.value = 0.12;
    oscillator.connect(gain); gain.connect(context.destination); oscillator.start();
    let high = true;
    toneRef.current = window.setInterval(() => { high = !high; oscillator.frequency.setTargetAtTime(high ? 880 : 660, context.currentTime, 0.03); }, 450);
    audioRef.current = { context, oscillator };
  };
  const activate = async () => {
    setActive(true); setStatus('HELP ALERT ACTIVE — attract nearby attention and show your message.');
    if (soundEnabled) { try { startSound(); } catch { setStatus('Audio could not start. The visual alert remains active.'); } }
    if (vibrationEnabled && navigator.vibrate) { navigator.vibrate([400, 180, 400]); audioRef.current = { ...(audioRef.current || {}), vibrationTimer: window.setInterval(() => navigator.vibrate([400, 180, 400]), 1400) }; }
  };
  const begin = () => {
    if (active || countdown > 0) return;
    const seconds = Number(delay);
    if (!seconds) { void activate(); return; }
    setCountdown(seconds); setStatus(`Alarm will activate in ${seconds} seconds. Press Cancel to stop the countdown.`);
    let remaining = seconds;
    timerRef.current = window.setInterval(() => { remaining -= 1; setCountdown(remaining); if (remaining <= 0) { window.clearInterval(timerRef.current); timerRef.current = null; void activate(); } }, 1000);
  };
  const cancelCountdown = () => { window.clearInterval(timerRef.current); timerRef.current = null; setCountdown(0); setStatus('Countdown cancelled. Alarm is off.'); };
  useEffect(() => () => {
    window.clearInterval(timerRef.current); window.clearInterval(toneRef.current); window.clearInterval(audioRef.current?.vibrationTimer);
    if (audioRef.current?.oscillator) { try { audioRef.current.oscillator.stop(); } catch {} }
    if (audioRef.current?.context) audioRef.current.context.close().catch(() => {});
    if (navigator.vibrate) navigator.vibrate(0);
  }, []);
  return (
    <WorkspaceLayout title="Help Alarm">
      <div className="space-y-7">
        <PageHeader title="Emergency Help Alarm" description="A user-controlled audible and visual alert to help attract attention nearby." />
        <div className="surface-card rounded-2xl p-4 flex gap-3 items-start"><ShieldAlert className="w-6 h-6 text-[var(--accent)] shrink-0" aria-hidden="true" /><p className="text-sm" style={{ color: 'var(--text-secondary)' }}>This feature does not call emergency services, send your location, or guarantee that someone will respond. Sound depends on device volume, browser permissions and hardware. Use local emergency services or a trusted person when needed.</p></div>
        <section className={`rounded-2xl border-2 p-5 sm:p-8 text-center space-y-5 ${active ? 'border-red-600 bg-red-50 text-red-950' : 'border-[var(--border-color)] bg-[var(--bg-surface)]'}`} aria-live="assertive">
          <div className="flex justify-center"><div className={`rounded-full p-4 ${active ? 'bg-red-200' : 'bg-[var(--accent-soft)]'}`}><BellRing className={`w-10 h-10 ${active ? 'text-red-700' : 'text-[var(--accent)]'}`} aria-hidden="true" /></div></div>
          <h2 className="text-2xl sm:text-3xl font-extrabold">{active ? 'HELP ALERT ACTIVE' : countdown > 0 ? 'GET READY' : 'NEED HELP?'}</h2>
          <p className="text-lg sm:text-xl font-semibold">{message || 'I need help. Please approach me.'}</p>
          {countdown > 0 && <p className="text-4xl font-black" aria-label={`${countdown} seconds remaining`}>{countdown}</p>}
          {!active && countdown === 0 && <Button size="lg" variant="danger" onClick={begin} className="min-w-56 min-h-16 text-xl"><AlertTriangle className="w-6 h-6" />ACTIVATE HELP ALARM</Button>}
          {countdown > 0 && <Button size="lg" variant="outline" onClick={cancelCountdown}>Cancel countdown</Button>}
          {active && <Button size="lg" variant="danger" onClick={stop} className="min-w-56 min-h-16 text-xl"><CircleStop className="w-6 h-6" />STOP ALARM</Button>}
          <p className="text-sm" role="status">{status}</p>
        </section>
        <section className="surface-card rounded-2xl p-5 sm:p-6 space-y-4" aria-labelledby="settings-heading">
          <h2 id="settings-heading" className="text-lg font-semibold">Alert settings</h2>
          <label className="block text-sm font-medium space-y-2">Emergency message<textarea value={message} onChange={(e) => setMessage(e.target.value)} maxLength={240} rows={3} className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] p-3" /></label>
          <label className="block text-sm font-medium space-y-2">Activation delay<select value={delay} onChange={(e) => setDelay(e.target.value)} className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] p-3"><option value="0">Activate immediately</option><option value="3">3-second countdown</option><option value="5">5-second countdown</option></select></label>
          <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={soundEnabled} onChange={(e) => setSoundEnabled(e.target.checked)} className="w-5 h-5 accent-[var(--accent)]" /><Volume2 className="w-4 h-4" />Audible repeating alert</label>
          <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={vibrationEnabled} onChange={(e) => setVibrationEnabled(e.target.checked)} className="w-5 h-5 accent-[var(--accent)]" />Vibration when supported</label>
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>Sound is generated by the browser at a moderate level; it cannot override device volume or silent settings. Keep this page open while the alert is active.</p>
        </section>
      </div>
    </WorkspaceLayout>
  );
}
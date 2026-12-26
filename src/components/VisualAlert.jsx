import { useState } from 'react';
import { BellRing, Vibrate, Square } from 'lucide-react';
import { Button } from './Button';

export function VisualAlert() {
  const [active, setActive] = useState(false);
  const [message, setMessage] = useState('');
  const vibrationSupported = typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';

  const startAlert = () => {
    setActive(true);
    setMessage('Visual alert is active. The alert is shown on screen.');
    if (vibrationSupported) navigator.vibrate([180, 100, 180]);
  };

  const stopAlert = () => {
    setActive(false);
    setMessage('Visual alert stopped.');
    if (vibrationSupported) navigator.vibrate(0);
  };

  return (
    <section className="surface-card rounded-2xl p-6 space-y-4" aria-labelledby="visual-alert-heading">
      <div className="flex items-center gap-2">
        <BellRing className="w-5 h-5 text-[var(--accent)]" aria-hidden="true" />
        <h2 id="visual-alert-heading" className="font-semibold">Visual Alert Preview</h2>
      </div>
      <p className="text-sm text-[var(--text-secondary)]">
        Preview a screen-based notification with optional device vibration. This is a manual preview, not an automatic sound detector or emergency alert.
      </p>
      {active && (
        <div className="rounded-xl border-2 border-[var(--accent)] bg-[var(--accent-soft)] p-5 text-center" role="alert" aria-live="assertive">
          <BellRing className="w-8 h-8 mx-auto mb-2 text-[var(--accent)]" aria-hidden="true" />
          <p className="font-bold text-lg">VISUAL ALERT</p>
          <p className="text-sm mt-1">Please check your notification.</p>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-3">
        {!active ? (
          <Button onClick={startAlert}><BellRing className="w-4 h-4" aria-hidden="true" /><span>Preview alert</span></Button>
        ) : (
          <Button variant="danger" onClick={stopAlert}><Square className="w-4 h-4" aria-hidden="true" /><span>Stop alert</span></Button>
        )}
        <span className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
          <Vibrate className="w-4 h-4" aria-hidden="true" />
          {vibrationSupported ? 'Vibration supported on this device' : 'Screen alert only on this device'}
        </span>
      </div>
      <p className="sr-only" role="status" aria-live="polite">{message}</p>
    </section>
  );
}

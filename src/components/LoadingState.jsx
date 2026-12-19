import { Loader2 } from 'lucide-react';

export function LoadingState({ message = 'Loading...' }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center py-12 px-6 text-center"
    >
      <Loader2
        className="w-8 h-8 animate-spin mb-3"
        style={{ color: 'var(--accent)' }}
        aria-hidden="true"
      />
      <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
        {message}
      </p>
    </div>
  );
}

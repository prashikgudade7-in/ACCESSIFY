export function StatusBadge({ variant = 'neutral', dot = false, children, className = '' }) {
  const styles = {
    neutral:
      'border-[var(--border-color)] text-[var(--text-secondary)] bg-[var(--bg-muted)]',
    success: 'border-[#16A34A] text-[#16A34A] bg-[#16A34A]/10',
    warning: 'border-[#D97706] text-[#D97706] bg-[#D97706]/10',
    danger: 'border-[#DC2626] text-[#DC2626] bg-[#DC2626]/10',
    accent: 'border-[var(--accent)] text-[var(--accent)] bg-[var(--accent-soft)]',
  };

  const dotColors = {
    neutral: 'bg-[var(--text-secondary)]',
    success: 'bg-[#16A34A] animate-pulse',
    warning: 'bg-[#D97706]',
    danger: 'bg-[#DC2626]',
    accent: 'bg-[var(--accent)]',
  };

  return (
    <span
      className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold border ${
        styles[variant] || styles.neutral
      } ${className}`}
    >
      {dot && (
        <span
          className={`w-2 h-2 rounded-full shrink-0 ${dotColors[variant] || dotColors.neutral}`}
          aria-hidden="true"
        />
      )}
      <span>{children}</span>
    </span>
  );
}

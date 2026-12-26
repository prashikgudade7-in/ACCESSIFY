import { memo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

function FeatureCardComponent({
  icon: Icon,
  title,
  description,
  to,
  actionLabel = 'Explore',
  status,
  badge,
  children,
}) {
  return (
    <article className="surface-card rounded-2xl p-6 flex flex-col justify-between transition-shadow hover:shadow-md">
      <div>
        <div className="flex items-start justify-between gap-4 mb-4">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
          >
            {Icon && <Icon className="w-6 h-6" aria-hidden="true" />}
          </div>
          {badge && (
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[var(--bg-muted)] text-[var(--text-secondary)] border border-[var(--border-color)]">
              {badge}
            </span>
          )}
        </div>

        <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
          {title}
        </h3>
        <p className="text-sm leading-relaxed mb-4" style={{ color: 'var(--text-secondary)' }}>
          {description}
        </p>

        {children && <div className="mb-4">{children}</div>}
      </div>

      <div className="pt-4 border-t border-[var(--border-color)] flex items-center justify-between gap-3">
        {status ? (
          <span className="text-xs font-medium text-[var(--text-secondary)]">{status}</span>
        ) : (
          <span />
        )}
        {to && (
          <Link
            to={to}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent)] hover:text-[var(--accent-hover)] transition-colors"
          >
            <span>{actionLabel}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        )}
      </div>
    </article>
  );
}

export const FeatureCard = memo(FeatureCardComponent);

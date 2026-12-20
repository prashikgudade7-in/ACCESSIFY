import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';

const LABELS = {
  dashboard: 'Workspace',
  captions: 'Live Captions',
  'read-aloud': 'Read Aloud',
  'image-explainer': 'Image Explainer',
  'visual-talk': 'Visual Talk',
  'sign-language': 'Sign Language Studio',
  'study-companion': 'Study Companion',
  'smart-reader': 'Smart Document Reader',
  'emergency-card': 'Emergency Identity Card',
  'help-alarm': 'Emergency Help Alarm',
  connect: 'ACCESSIFY CONNECT',
  settings: 'Accessibility Settings',
  'accessibility-audit': 'Accessibility Audit Centre',
};

export function Breadcrumbs() {
  const location = useLocation();
  const segments = location.pathname.split('/').filter(Boolean);
  const current = segments.at(-1) || 'dashboard';
  const currentLabel = LABELS[current] || 'Workspace';
  const items = [{ label: 'Home', href: '/' }];
  if (current !== 'dashboard') items.push({ label: 'Workspace', href: '/dashboard' });
  items.push({ label: currentLabel, href: location.pathname });

  useEffect(() => {
    const data = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: items.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item.label,
        item: new URL(item.href, window.location.origin).toString(),
      })),
    };
    let script = document.querySelector('script[data-accessify-breadcrumb-schema]');
    if (!script) {
      script = document.createElement('script');
      script.type = 'application/ld+json';
      script.dataset.accessifyBreadcrumbSchema = 'true';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(data);
    return () => script?.remove();
  }, [location.pathname]);

  return (
    <nav aria-label="Breadcrumb" className="mb-5 text-sm text-[var(--text-secondary)]">
      <ol className="flex flex-wrap items-center gap-2">
        {items.map((item, index) => (
          <li key={item.href} className="flex items-center gap-2">
            {index > 0 && <span aria-hidden="true">/</span>}
            {index === items.length - 1 ? (
              <span aria-current="page" className="font-medium text-[var(--text-primary)]">{item.label}</span>
            ) : (
              <Link to={item.href} className="underline-offset-4 hover:underline hover:text-[var(--accent)]">{item.label}</Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

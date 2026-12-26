import { useEffect } from 'react';

export function useDocumentTitle(title, description) {
  useEffect(() => {
    if (title) {
      document.title = `${title} | ACCESSIFY`;
    }
    if (description) {
      let meta = document.querySelector('meta[name="description"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.name = 'description';
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', description);
    }

    const canonicalUrl = new URL(window.location.pathname, 'https://accessify.pages.dev').href;
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;

    const updateMeta = (selector, attribute, value, create) => {
      let element = document.querySelector(selector);
      if (!element && create) {
        element = document.createElement('meta');
        Object.entries(create).forEach(([key, item]) => element.setAttribute(key, item));
        document.head.appendChild(element);
      }
      if (element) element.setAttribute(attribute, value);
    };
    const pageTitle = title ? `${title} | ACCESSIFY` : document.title;
    updateMeta('meta[property="og:title"]', 'content', pageTitle, { property: 'og:title' });
    updateMeta('meta[property="og:description"]', 'content', description || '', { property: 'og:description' });
    updateMeta('meta[property="og:url"]', 'content', canonicalUrl, { property: 'og:url' });
    updateMeta('meta[name="twitter:title"]', 'content', pageTitle, { name: 'twitter:title' });
    updateMeta('meta[name="twitter:description"]', 'content', description || '', { name: 'twitter:description' });
  }, [title, description]);
}

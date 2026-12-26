import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, Accessibility } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { VoiceNavigation } from './VoiceNavigation';

export function WorkspaceLayout({ children, title }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const previousPathRef = useRef(location.pathname);
  useEffect(() => {
    const desktopQuery = window.matchMedia('(min-width: 1024px)');
    const closeOnDesktop = (event) => {
      if (event.matches) setMobileOpen(false);
    };
    desktopQuery.addEventListener?.('change', closeOnDesktop);
    return () => desktopQuery.removeEventListener?.('change', closeOnDesktop);
  }, []);
  const menuButtonRef = useRef(null);
  useEffect(() => {
    if (previousPathRef.current === location.pathname) return;
    previousPathRef.current = location.pathname;
    requestAnimationFrame(() => {
      const heading = document.querySelector('#main-content h1');
      if (heading) {
        if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1');
        heading.focus();
      }
    });
  }, [location.pathname]);

  const toggleCollapsed = useCallback(() => setCollapsed((prev) => !prev), []);

  const closeMobile = useCallback(() => {
    setMobileOpen(false);
    requestAnimationFrame(() => menuButtonRef.current?.focus());
  }, []);

  return (
    <div className="min-h-screen flex bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={toggleCollapsed}
        mobileOpen={mobileOpen}
        onCloseMobile={closeMobile}
      />

      <div className="flex-1 flex flex-col min-w-0" aria-hidden={mobileOpen} inert={mobileOpen}>
        <header className="lg:hidden sticky top-0 z-30 h-16 px-4 flex items-center justify-between border-b border-[var(--border-color)] bg-[var(--bg-surface)]">
          <Link
            to="/"
            className="flex items-center gap-2.5 font-bold text-base"
            style={{ color: 'var(--text-primary)' }}
          >
            <span
              className="w-8 h-8 rounded-lg flex items-center justify-center text-white"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              <Accessibility className="w-4 h-4" aria-hidden="true" />
            </span>
            <span>{title || 'ACCESSIFY'}</span>
          </Link>
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMobileOpen(true)}
            className="p-2 rounded-lg border border-[var(--border-color)] text-[var(--text-primary)]"
            aria-label="Open workspace navigation"
            aria-expanded={mobileOpen}
            aria-controls="workspace-sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>
        </header>

        <main id="main-content" className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <div className="mb-6 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 sm:p-4">
            <VoiceNavigation />
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}

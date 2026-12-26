import { memo, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Accessibility,
  LayoutDashboard,
  Mic,
  Volume2,
  Image as ImageIcon,
  BookOpenText,
  MessageSquareText,
  Hand,
  BookOpen,
  FileText,
  ShieldCheck,
  Siren,
  Radio,
  ClipboardCheck,
  Settings,
  Info,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { label: 'Overview', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Live Captions', to: '/captions', icon: Mic },
  { label: 'Read Aloud', to: '/read-aloud', icon: Volume2 },
  { label: 'AI Image Explainer', to: '/image-explainer', icon: ImageIcon },
  { label: 'Learning Simplifier', to: '/simplifier', icon: BookOpenText },
  { label: 'Visual Talk', to: '/visual-talk', icon: MessageSquareText },
  { label: 'Sign Language Studio', to: '/sign-language', icon: Hand },
  { label: 'Study Companion', to: '/study-companion', icon: BookOpen },
  { label: 'Smart Document Reader', to: '/smart-reader', icon: FileText },
  { label: 'Emergency Identity Card', to: '/emergency-card', icon: ShieldCheck },
  { label: 'Emergency Help Alarm', to: '/help-alarm', icon: Siren },
  { label: 'ACCESSIFY CONNECT', to: '/connect', icon: Radio },
  { label: 'Accessibility Audit Centre', to: '/accessibility-audit', icon: ClipboardCheck },
  { label: 'Accessibility Settings', to: '/settings', icon: Settings },
  { label: 'About ACCESSIFY', to: '/about', icon: Info },
];

function SidebarComponent({ collapsed, onToggleCollapse, mobileOpen, onCloseMobile }) {
  const location = useLocation();
  const sidebarRef = useRef(null);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(max-width: 1023px)').matches
  );
  const sidebarInactive = isMobile && !mobileOpen;

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 1023px)');
    const handleViewportChange = (event) => setIsMobile(event.matches);
    setIsMobile(mediaQuery.matches);
    mediaQuery.addEventListener?.('change', handleViewportChange);
    return () => mediaQuery.removeEventListener?.('change', handleViewportChange);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onCloseMobile?.();
        return;
      }
      if (e.key === 'Tab' && sidebarRef.current) {
        const items = sidebarRef.current.querySelectorAll('a[href], button:not([disabled])');
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
      }
    };
    sidebarRef.current?.querySelector('a[href], button:not([disabled])')?.focus();
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileOpen, onCloseMobile]);

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        ref={sidebarRef}
        id="workspace-sidebar"
        role={mobileOpen ? "dialog" : undefined}
        aria-modal={mobileOpen ? "true" : undefined}
        aria-label="Workspace navigation"
        aria-hidden={sidebarInactive}
        inert={sidebarInactive}
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen flex flex-col border-r border-[var(--border-color)] bg-[var(--bg-surface)] transition-all duration-200 ${
          collapsed ? 'lg:w-20' : 'lg:w-64'
        } ${mobileOpen ? 'translate-x-0 w-64' : '-translate-x-full lg:translate-x-0'}`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-[var(--border-color)] shrink-0">
          <Link
            to="/"
            className="flex items-center gap-2.5 font-bold text-base tracking-tight overflow-hidden"
            style={{ color: 'var(--text-primary)' }}
          >
            <span
              className="w-9 h-9 rounded-lg flex items-center justify-center text-white shrink-0"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              <Accessibility className="w-5 h-5" aria-hidden="true" />
            </span>
            {!collapsed && <span className="truncate">ACCESSIFY</span>}
          </Link>

          <button
            type="button"
            onClick={onToggleCollapse}
            className="hidden lg:inline-flex p-1.5 rounded-lg border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg border border-[var(--border-color)] text-[var(--text-secondary)]"
            aria-label="Close sidebar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1.5 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.to;

            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={onCloseMobile}
                title={collapsed ? item.label : undefined}
                aria-current={isActive ? 'page' : undefined}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  collapsed ? 'lg:justify-center' : ''
                } ${
                  isActive
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[var(--border-color)]">
          <Link
            to="/"
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)] ${
              collapsed ? 'lg:justify-center' : ''
            }`}
            title={collapsed ? 'Back to Landing Page' : undefined}
          >
            <span>{collapsed ? 'Home' : 'Back to Landing Page'}</span>
          </Link>
        </div>
      </aside>
    </>
  );
}

export const Sidebar = memo(SidebarComponent);

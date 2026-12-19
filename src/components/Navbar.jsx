import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Accessibility, Menu, X, ArrowRight } from 'lucide-react';
import { Button } from './Button';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen]);

  const navLinks = [
    { label: 'Home', to: '/' },
    { label: 'Features', to: '/#features' },
    { label: 'How It Works', to: '/#how-it-works' },
    { label: 'About', to: '/about' },
  ];

  const handleHashClick = (to) => {
    setMobileOpen(false);
    if (to.startsWith('/#') && location.pathname === '/') {
      const id = to.replace('/#', '');
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-color)] bg-[var(--bg-surface)]/95 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link
            to="/"
            className="flex items-center gap-2.5 font-bold text-lg tracking-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            <span
              className="w-9 h-9 rounded-lg flex items-center justify-center text-white"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              <Accessibility className="w-5 h-5" aria-hidden="true" />
            </span>
            <span>ACCESSIFY</span>
          </Link>

          <nav className="hidden md:flex items-center gap-8" aria-label="Main navigation">
            {navLinks.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                onClick={() => handleHashClick(item.to)}
                className="text-sm font-medium transition-colors hover:text-[var(--accent)]"
                style={{
                  color:
                    location.pathname === item.to
                      ? 'var(--accent)'
                      : 'var(--text-secondary)',
                }}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <Link to="/dashboard">
              <Button size="sm">
                <span>Launch App</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Button>
            </Link>
          </div>

          <button
            type="button"
            className="md:hidden p-2 rounded-lg border border-[var(--border-color)] text-[var(--text-primary)]"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[var(--border-color)] bg-[var(--bg-surface)] px-4 py-4 space-y-3">
          <nav className="flex flex-col space-y-2" aria-label="Mobile navigation">
            {navLinks.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                onClick={() => handleHashClick(item.to)}
                className="px-3 py-2 rounded-lg text-sm font-medium hover:bg-[var(--bg-muted)]"
                style={{ color: 'var(--text-primary)' }}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="pt-2 border-t border-[var(--border-color)]">
            <Link to="/dashboard" onClick={() => setMobileOpen(false)}>
              <Button className="w-full">
                <span>Launch App</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

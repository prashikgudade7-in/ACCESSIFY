import { Link } from 'react-router-dom';
import { ArrowLeft, Home, SearchX } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Button } from '../components/Button';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function NotFound() {
  useDocumentTitle('Page Not Found', 'The page you requested could not be found on ACCESSIFY.');

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Navbar />
      <main id="main-content" className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="surface-card rounded-2xl p-8 sm:p-10 max-w-md w-full text-center space-y-5">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto"
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
          >
            <SearchX className="w-7 h-7" aria-hidden="true" />
          </div>
          <p className="text-xs font-bold uppercase tracking-widest text-[var(--accent)]">
            404 Error
          </p>
          <h1 className="text-2xl font-bold tracking-tight">Page Not Found</h1>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            The page you are looking for does not exist or may have been moved.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link to="/">
              <Button variant="outline">
                <Home className="w-4 h-4" aria-hidden="true" />
                <span>Go Home</span>
              </Button>
            </Link>
            <Link to="/dashboard">
              <Button>
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Open Workspace</span>
              </Button>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

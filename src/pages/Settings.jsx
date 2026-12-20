import { useEffect, useState, useRef } from 'react';
import { RotateCcw, Eye, Volume2, Keyboard } from 'lucide-react';
import { WorkspaceLayout } from '../components/WorkspaceLayout';
import { Button } from '../components/Button';
import { PageHeader } from '../components/PageHeader';
import { useAccessibility } from '../hooks/useAccessibility';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import {
  isSpeechSynthesisSupported,
  getAvailableVoices,
} from '../services/speechSynthesis';

const FONT_SIZES = [
  { value: 'sm', label: 'Small' },
  { value: 'md', label: 'Medium (Default)' },
  { value: 'lg', label: 'Large' },
  { value: 'xl', label: 'Extra Large' },
];

const LANGUAGES = [
  { code: 'en-US', label: 'English (US)' },
  { code: 'en-GB', label: 'English (UK)' },
  { code: 'hi-IN', label: 'Hindi (India)' },
  { code: 'es-ES', label: 'Spanish (Spain)' },
  { code: 'fr-FR', label: 'French (France)' },
  { code: 'de-DE', label: 'German (Germany)' },
  { code: 'ja-JP', label: 'Japanese (Japan)' },
];

export function Settings() {
  useDocumentTitle(
    'Accessibility Settings',
    'Customize theme, high-contrast mode, font size, reading spacing, reduced motion, and speech preferences.'
  );
  const { preferences, updatePreference, applyProfile, resetPreferences } = useAccessibility();
  const [voices, setVoices] = useState([]);
  const [resetMessage, setResetMessage] = useState('');
  const resetTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) {
        clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isSpeechSynthesisSupported()) return;
    const loadVoices = () => setVoices(getAvailableVoices());
    loadVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
    };
  }, []);

  const handleReset = () => {
    resetPreferences();
    setResetMessage('Settings reset to defaults.');
    if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    resetTimerRef.current = setTimeout(() => setResetMessage(''), 2500);
  };

  return (
    <WorkspaceLayout title="Accessibility Settings">
      <div className="max-w-4xl space-y-6">
        <PageHeader
          title="Accessibility Settings"
          description="Customize display, reading, and speech preferences. Changes are saved automatically."
          actions={
            <Button variant="outline" size="sm" onClick={handleReset}>
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Reset Defaults</span>
            </Button>
          }
        />

        {resetMessage && (
          <p role="status" aria-live="polite" className="text-sm font-medium text-[#16A34A]">
            {resetMessage}
          </p>
        )}

        <section className="surface-card rounded-2xl p-6 space-y-4" aria-labelledby="profiles-heading">
          <div>
            <h2 id="profiles-heading" className="text-lg font-semibold">Accessibility Profiles</h2>
            <p className="text-sm text-[var(--text-secondary)] mt-1">Choose a display and reading preset. Profiles only adjust the preferences shown here; they do not configure external assistive technology. You can edit every setting below.</p>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            {Object.entries({"default":{"label":"Default","description":"Balanced display and reading settings.","settings":{"theme":"light","highContrast":false,"fontSize":"md","comfortableSpacing":false,"reducedMotion":false}},"visual":{"label":"Visual accessibility","description":"Larger text, stronger contrast and comfortable reading spacing.","settings":{"highContrast":true,"fontSize":"xl","comfortableSpacing":true}},"hearing":{"label":"Hearing accessibility","description":"Visual-first presentation. Speech tools remain available when wanted.","settings":{"highContrast":true,"fontSize":"lg","comfortableSpacing":true}},"speech":{"label":"Speech accessibility","description":"A text-first setup with large readable controls and comfortable spacing.","settings":{"highContrast":true,"fontSize":"lg","comfortableSpacing":true}},"reading":{"label":"Reading and learning","description":"Larger text, comfortable spacing and reduced motion for reading tasks.","settings":{"fontSize":"lg","comfortableSpacing":true,"reducedMotion":true}},"combined":{"label":"Combined accessibility","description":"A high-contrast, large-text setup with comfortable spacing and reduced motion.","settings":{"highContrast":true,"fontSize":"xl","comfortableSpacing":true,"reducedMotion":true}}}).map(([id, profile]) => (
              <button key={id} type="button" onClick={() => applyProfile(id)} aria-pressed={preferences.profile === id}
                className={`rounded-xl border p-4 text-left transition-colors ${preferences.profile === id ? 'border-[var(--accent)] bg-[var(--accent-soft)]' : 'border-[var(--border-color)] hover:bg-[var(--bg-muted)]'}`}>
                <span className="block font-semibold text-sm">{profile.label}</span>
                <span className="block text-xs mt-1 text-[var(--text-secondary)]">{profile.description}</span>
                {preferences.profile === id && <span className="inline-block mt-2 text-xs font-semibold text-[var(--accent)]">Currently selected</span>}
              </button>
            ))}
          </div>
          {preferences.profile === 'custom' && <p role="status" className="text-sm text-[var(--text-secondary)]">Custom settings are active.</p>}
        </section>

        {/* Display Preferences */}
        <section className="surface-card rounded-2xl p-6 space-y-5" aria-labelledby="display-heading">
          <div className="flex items-center gap-2 pb-3 border-b border-[var(--border-color)]">
            <Eye className="w-5 h-5 text-[var(--accent)]" aria-hidden="true" />
            <h2 id="display-heading" className="text-lg font-semibold">
              Display &amp; Reading Preferences
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <label htmlFor="pref-theme" className="block text-sm font-medium mb-2">
                Color Theme
              </label>
              <select
                id="pref-theme"
                value={preferences.theme}
                onChange={(e) => updatePreference('theme', e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] text-sm"
              >
                <option value="light">Light Theme</option>
                <option value="dark">Dark Theme</option>
              </select>
            </div>

            <div>
              <label htmlFor="pref-font-size" className="block text-sm font-medium mb-2">
                Interface Font Size
              </label>
              <select
                id="pref-font-size"
                value={preferences.fontSize}
                onChange={(e) => updatePreference('fontSize', e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] text-sm"
              >
                {FONT_SIZES.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-4 pt-2">
            <label className="flex items-center justify-between gap-4 cursor-pointer">
              <div>
                <p className="text-sm font-medium">High-Contrast Mode</p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Increases text and border contrast for better visibility.
                </p>
              </div>
              <input
                type="checkbox"
                checked={preferences.highContrast}
                onChange={(e) => updatePreference('highContrast', e.target.checked)}
                className="w-5 h-5 accent-[var(--accent)]"
              />
            </label>

            <label className="flex items-center justify-between gap-4 cursor-pointer">
              <div>
                <p className="text-sm font-medium">Comfortable Reading Spacing</p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Increases line height and letter spacing across all pages.
                </p>
              </div>
              <input
                type="checkbox"
                checked={preferences.comfortableSpacing}
                onChange={(e) => updatePreference('comfortableSpacing', e.target.checked)}
                className="w-5 h-5 accent-[var(--accent)]"
              />
            </label>

            <label className="flex items-center justify-between gap-4 cursor-pointer">
              <div>
                <p className="text-sm font-medium">Reduced Motion</p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Minimizes transitions and animations throughout the interface.
                </p>
              </div>
              <input
                type="checkbox"
                checked={preferences.reducedMotion}
                onChange={(e) => updatePreference('reducedMotion', e.target.checked)}
                className="w-5 h-5 accent-[var(--accent)]"
              />
            </label>
          </div>
        </section>

        {/* Speech Preferences */}
        <section className="surface-card rounded-2xl p-6 space-y-5" aria-labelledby="speech-heading">
          <div className="flex items-center gap-2 pb-3 border-b border-[var(--border-color)]">
            <Volume2 className="w-5 h-5 text-[var(--accent)]" aria-hidden="true" />
            <h2 id="speech-heading" className="text-lg font-semibold">
              Speech Preferences
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <label htmlFor="pref-language" className="block text-sm font-medium mb-2">
                Preferred Speech Language
              </label>
              <select
                id="pref-language"
                value={preferences.speechLanguage}
                onChange={(e) => updatePreference('speechLanguage', e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] text-sm"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="pref-voice" className="block text-sm font-medium mb-2">
                Preferred Read Aloud Voice
              </label>
              <select
                id="pref-voice"
                value={preferences.speechVoice}
                onChange={(e) => updatePreference('speechVoice', e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] text-sm"
              >
                <option value="">Default System Voice</option>
                {voices.map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI}>
                    {v.name} ({v.lang})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="pref-rate" className="block text-sm font-medium mb-2">
              Default Reading Speed: {preferences.speechRate.toFixed(1)}x
            </label>
            <input
              id="pref-rate"
              type="range"
              min="0.5"
              max="2"
              step="0.1"
              value={preferences.speechRate}
              onChange={(e) => updatePreference('speechRate', parseFloat(e.target.value))}
              className="w-full max-w-md accent-[var(--accent)]"
            />
          </div>
        </section>

        {/* Navigation Info */}
        <section className="surface-card rounded-2xl p-6 space-y-3" aria-labelledby="nav-heading">
          <div className="flex items-center gap-2">
            <Keyboard className="w-5 h-5 text-[var(--accent)]" aria-hidden="true" />
            <h2 id="nav-heading" className="text-lg font-semibold">
              Keyboard &amp; Screen Reader Support
            </h2>
          </div>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            ACCESSIFY includes visible focus indicators, semantic landmarks, live regions for
            captions and status updates, and a skip-to-content link at the top of every page.
          </p>
        </section>
      </div>
    </WorkspaceLayout>
  );
}

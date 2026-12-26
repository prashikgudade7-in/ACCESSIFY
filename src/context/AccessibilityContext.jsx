import { createContext, useEffect, useState, useCallback } from 'react';

const STORAGE_KEY = 'accessify_preferences_v1';
const RECENT_TOOLS_KEY = 'accessify_recent_tools_v1';

const defaultPreferences = {
  theme: 'light', // 'light' | 'dark'
  highContrast: false,
  fontSize: 'md', // 'sm' | 'md' | 'lg' | 'xl'
  comfortableSpacing: false,
  reducedMotion: false,
  speechLanguage: 'en-US',
  speechVoice: '',
  speechRate: 1,
};

function normalizePreferences(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return defaultPreferences;
  const fontSizes = ['sm', 'md', 'lg', 'xl'];
  const languages = ['en-US', 'en-GB', 'hi-IN', 'es-ES', 'fr-FR', 'de-DE', 'ja-JP'];
  const rate = Number(value.speechRate);
  return {
    theme: value.theme === 'dark' ? 'dark' : 'light',
    highContrast: value.highContrast === true,
    fontSize: fontSizes.includes(value.fontSize) ? value.fontSize : 'md',
    comfortableSpacing: value.comfortableSpacing === true,
    reducedMotion: value.reducedMotion === true,
    speechLanguage: languages.includes(value.speechLanguage) ? value.speechLanguage : 'en-US',
    speechVoice: typeof value.speechVoice === 'string' ? value.speechVoice.slice(0, 256) : '',
    speechRate: Number.isFinite(rate) ? Math.min(2, Math.max(0.5, rate)) : 1,
  };
}

export const AccessibilityContext = createContext(null);

export function AccessibilityProvider({ children }) {
  const [preferences, setPreferences] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return normalizePreferences(JSON.parse(saved));
      }
    } catch {
      // Ignore storage errors
    }
    return defaultPreferences;
  });

  const [recentTools, setRecentTools] = useState(() => {
    try {
      const saved = sessionStorage.getItem(RECENT_TOOLS_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
    } catch {
      // Ignore storage errors
    }

    const root = document.documentElement;
    root.setAttribute('data-theme', preferences.theme);
    root.setAttribute('data-contrast', preferences.highContrast ? 'high' : 'normal');
    root.setAttribute('data-font-size', preferences.fontSize);
    root.setAttribute('data-spacing', preferences.comfortableSpacing ? 'comfortable' : 'normal');
    root.setAttribute('data-reduced-motion', preferences.reducedMotion ? 'true' : 'false');
  }, [preferences]);

  const updatePreference = useCallback((key, value) => {
    setPreferences((prev) => normalizePreferences({ ...prev, [key]: value }));
  }, []);

  const resetPreferences = useCallback(() => {
    setPreferences(defaultPreferences);
  }, []);

  const recordToolUsage = useCallback((toolId) => {
    setRecentTools((prev) => {
      const next = [toolId, ...prev.filter((id) => id !== toolId)].slice(0, 3);
      try {
        sessionStorage.setItem(RECENT_TOOLS_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  return (
    <AccessibilityContext.Provider
      value={{
        preferences,
        updatePreference,
        resetPreferences,
        recentTools,
        recordToolUsage,
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
}

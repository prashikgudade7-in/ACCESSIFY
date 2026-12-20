import { createContext, useEffect, useState, useCallback } from 'react';

const STORAGE_KEY = 'accessify_preferences_v1';
const RECENT_TOOLS_KEY = 'accessify_recent_tools_v1';

const defaultPreferences = {
  profile: 'default',
  theme: 'light', // 'light' | 'dark'
  highContrast: false,
  fontSize: 'md', // 'sm' | 'md' | 'lg' | 'xl'
  comfortableSpacing: false,
  reducedMotion: false,
  speechLanguage: 'en-US',
  speechVoice: '',
  speechRate: 1,
};

export const AccessibilityContext = createContext(null);

export function AccessibilityProvider({ children }) {
  const [preferences, setPreferences] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return { ...defaultPreferences, ...JSON.parse(saved) };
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
    setPreferences((prev) => ({ ...prev, [key]: value, ...(key === 'profile' ? {} : { profile: 'custom' }) }));
  }, []);

  const applyProfile = useCallback((profileId) => {
    const profiles = {"default":{"label":"Default","description":"Balanced display and reading settings.","settings":{"theme":"light","highContrast":false,"fontSize":"md","comfortableSpacing":false,"reducedMotion":false}},"visual":{"label":"Visual accessibility","description":"Larger text, stronger contrast and comfortable reading spacing.","settings":{"highContrast":true,"fontSize":"xl","comfortableSpacing":true}},"hearing":{"label":"Hearing accessibility","description":"Visual-first presentation. Speech tools remain available when wanted.","settings":{"highContrast":true,"fontSize":"lg","comfortableSpacing":true}},"speech":{"label":"Speech accessibility","description":"A text-first setup with large readable controls and comfortable spacing.","settings":{"highContrast":true,"fontSize":"lg","comfortableSpacing":true}},"reading":{"label":"Reading and learning","description":"Larger text, comfortable spacing and reduced motion for reading tasks.","settings":{"fontSize":"lg","comfortableSpacing":true,"reducedMotion":true}},"combined":{"label":"Combined accessibility","description":"A high-contrast, large-text setup with comfortable spacing and reduced motion.","settings":{"highContrast":true,"fontSize":"xl","comfortableSpacing":true,"reducedMotion":true}}};
    const selected = profiles[profileId];
    if (!selected) return;
    setPreferences((prev) => ({ ...prev, ...selected.settings, profile: profileId }));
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
        applyProfile,
        resetPreferences,
        recentTools,
        recordToolUsage,
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
}

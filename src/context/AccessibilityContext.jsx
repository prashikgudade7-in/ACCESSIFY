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

function readPreferences() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return defaultPreferences;
    const merged = { ...defaultPreferences, ...saved };
    return {
      ...merged,
      profile: typeof merged.profile === 'string' ? merged.profile : 'default',
      theme: ['light', 'dark'].includes(merged.theme) ? merged.theme : defaultPreferences.theme,
      highContrast: typeof merged.highContrast === 'boolean' ? merged.highContrast : false,
      fontSize: ['sm', 'md', 'lg', 'xl'].includes(merged.fontSize) ? merged.fontSize : defaultPreferences.fontSize,
      comfortableSpacing: typeof merged.comfortableSpacing === 'boolean' ? merged.comfortableSpacing : false,
      reducedMotion: typeof merged.reducedMotion === 'boolean' ? merged.reducedMotion : false,
      speechLanguage: typeof merged.speechLanguage === 'string' && merged.speechLanguage.length <= 20 ? merged.speechLanguage : defaultPreferences.speechLanguage,
      speechVoice: typeof merged.speechVoice === 'string' ? merged.speechVoice : '',
      speechRate: Number.isFinite(Number(merged.speechRate)) ? Math.min(2, Math.max(0.5, Number(merged.speechRate))) : defaultPreferences.speechRate,
    };
  } catch {
    return defaultPreferences;
  }
}

export function AccessibilityProvider({ children }) {
  const [preferences, setPreferences] = useState(readPreferences);

  const [recentTools, setRecentTools] = useState(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(RECENT_TOOLS_KEY) || '[]');
      return Array.isArray(saved) ? saved.filter((id) => typeof id === 'string').slice(0, 3) : [];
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

import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mic, MicOff, HelpCircle } from 'lucide-react';
import { Button } from './Button';
import { useAccessibility } from '../hooks/useAccessibility';

const ROUTES = [
  { phrases: ['dashboard', 'home', 'workspace', 'डैशबोर्ड', 'होम', 'कार्यस्थान'], path: '/dashboard', label: 'Dashboard' },
  { phrases: ['captions', 'live captions', 'start captions', 'लाइव कैप्शन', 'कैप्शन'], path: '/captions', label: 'Live Captions' },
  { phrases: ['read aloud', 'reader', 'text to speech', 'पढ़कर सुनाओ', 'रीड अलाउड'], path: '/read-aloud', label: 'Read Aloud' },
  { phrases: ['image explainer', 'explain image', 'image description', 'चित्र समझाओ', 'तस्वीर समझाओ'], path: '/image-explainer', label: 'Image Explainer' },
  { phrases: ['settings', 'accessibility settings', 'सेटिंग्स', 'अभिगम्यता सेटिंग्स'], path: '/settings', label: 'Settings' },
];

function normalizeCommand(value) {
  return value.toLowerCase().trim().replace(/[.,!?]/g, '').replace(/\s+/g, ' ');
}

export function VoiceNavigation() {
  const navigate = useNavigate();
  const { preferences, updatePreference } = useAccessibility();
  const [listening, setListening] = useState(false);
  const [message, setMessage] = useState('Voice navigation is off. Activate it to issue a command.');
  const [showHelp, setShowHelp] = useState(false);
  const recognitionRef = useRef(null);
  const supported = typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

  const stop = () => {
    if (recognitionRef.current) {
      recognitionRef.current.onend = null;
      try { recognitionRef.current.stop(); } catch { /* already stopped */ }
      recognitionRef.current = null;
    }
    setListening(false);
  };

  useEffect(() => () => {
    if (recognitionRef.current) {
      recognitionRef.current.onend = null;
      try { recognitionRef.current.stop(); } catch { /* already stopped */ }
    }
  }, []);

  const runCommand = (raw) => {
    const command = normalizeCommand(raw);
    const route = ROUTES.find((item) => item.phrases.some((phrase) =>
      command === phrase || command.includes(phrase)
    ));
    if (route) {
      navigate(route.path);
      setMessage(`Opening ${route.label}.`);
      return;
    }
    if (command.includes('high contrast') || command.includes('हाई कॉन्ट्रास्ट')) {
      updatePreference('highContrast', true);
      setMessage('High contrast enabled.');
    } else if (command.includes('dark mode') || command.includes('dark theme') || command.includes('डार्क मोड')) {
      updatePreference('theme', 'dark');
      setMessage('Dark theme enabled.');
    } else if (command.includes('light mode') || command.includes('light theme') || command.includes('लाइट मोड')) {
      updatePreference('theme', 'light');
      setMessage('Light theme enabled.');
    } else if (command.includes('increase text') || command.includes('larger text') || command.includes('बड़ा टेक्स्ट') || command.includes('अक्षर बड़े')) {
      updatePreference('fontSize', 'xl');
      setMessage('Larger text enabled.');
    } else if (command.includes('normal text') || command.includes('सामान्य टेक्स्ट')) {
      updatePreference('fontSize', 'md');
      setMessage('Default text size restored.');
    } else if (command.includes('reduce motion') || command.includes('मोशन कम')) {
      updatePreference('reducedMotion', true);
      setMessage('Reduced motion enabled.');
    } else if (command.includes('help') || command.includes('commands') || command.includes('मदद')) {
      setShowHelp(true);
      setMessage('Voice command help opened.');
    } else if (command.includes('stop listening') || command.includes('stop voice') || command.includes('सुनना बंद') || command.includes('वॉइस बंद')) {
      stop();
      setMessage('Voice navigation stopped.');
    } else {
      setMessage(`Command not recognized: ${raw}. Say “help” for examples.`);
    }
  };

  const start = () => {
    if (!supported || listening) return;
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = preferences.speechLanguage || 'en-IN';
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onstart = () => {
      setListening(true);
      setMessage('Listening for a voice command. Say “help” for available commands.');
    };
    recognition.onresult = (event) => {
      const result = event.results[event.results.length - 1];
      if (result?.isFinal && result[0]?.transcript) runCommand(result[0].transcript);
    };
    recognition.onerror = (event) => {
      setMessage(event.error === 'not-allowed'
        ? 'Microphone permission was denied. Allow microphone access in your browser to use voice navigation.'
        : `Voice navigation error: ${event.error || 'unknown error'}.`);
      setListening(false);
    };
    recognition.onend = () => {
      recognitionRef.current = null;
      setListening(false);
    };
    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      recognitionRef.current = null;
      setListening(false);
      setMessage('Could not start voice navigation. Please try again.');
    }
  };

  return (
    <div className="flex flex-col items-start gap-2">
      <div className="flex flex-wrap items-center gap-2">
        {listening ? (
          <Button size="sm" variant="secondary" onClick={() => { stop(); setMessage('Voice navigation stopped.'); }}>
            <MicOff className="w-4 h-4" aria-hidden="true" />
            <span>Stop voice</span>
          </Button>
        ) : (
          <Button size="sm" variant="outline" onClick={start} disabled={!supported}>
            <Mic className="w-4 h-4" aria-hidden="true" />
            <span>Voice navigation</span>
          </Button>
        )}
        <Button size="sm" variant="ghost" onClick={() => setShowHelp((value) => !value)} aria-expanded={showHelp} aria-controls="voice-command-help">
          <HelpCircle className="w-4 h-4" aria-hidden="true" />
          <span>Commands</span>
        </Button>
      </div>
      <p className="text-xs" role="status" aria-live="polite">{supported ? message : 'Voice navigation is not supported by this browser. Use the keyboard or screen reader controls instead.'}</p>
      {showHelp && (
        <div id="voice-command-help" className="surface-card rounded-xl p-4 text-sm w-full">
          <h3 className="font-semibold mb-2">Available voice commands</h3>
          <ul className="list-disc pl-5 space-y-1">
            <li>“Open dashboard”, “open captions”, “open read aloud”</li>
            <li>“Open image explainer”, “open settings”</li>
            <li>“Enable high contrast”, “dark mode”, “light mode”</li>
            <li>“Increase text”, “normal text”, “reduce motion”</li>
            <li>“Stop listening” or “help”</li>
            <li>Hindi commands (set Speech Language to Hindi): “डैशबोर्ड”, “लाइव कैप्शन”, “पढ़कर सुनाओ”, “चित्र समझाओ”, “सेटिंग्स”, “डार्क मोड”, “हाई कॉन्ट्रास्ट”, “मदद”, “सुनना बंद”</li>
          </ul>
          <p className="mt-3 text-xs text-[var(--text-secondary)]">Microphone access is requested only after you activate voice navigation. Recognition uses your selected speech language; Hindi navigation phrases are also supported. Speech recognition availability and processing are controlled by your browser.</p>
        </div>
      )}
    </div>
  );
}

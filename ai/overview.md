# ACCESSIFY — Product overview

ACCESSIFY is an accessibility-focused web application intended to make digital learning and information more inclusive for people with visual, hearing, and reading difficulties.

## Implemented tools
- Live Captions: speech-to-text using the browser Web Speech API where supported, with language selection and playback/transcript controls.
- Read Aloud: browser SpeechSynthesis with playback, voice, speed, and progress controls.
- PDF text extraction: PDF.js runs locally in the browser, subject to documented file and page limits.
- AI Image Explainer: image description interface with validation and an optional server-side Vision AI endpoint.
- Learning Simplifier: plain-language rewrites, study notes, and key ideas using optional server-side AI with local formatting fallback.
- Voice Navigation: opt-in English and Hindi spoken commands.
- Quick Communication: English and Hindi phrases, custom messages, copy, and optional browser speech.
- Accessibility settings: themes, high contrast, font scaling, reading spacing, reduced motion, and speech preferences.
- Visual alert preview: manual preview and device vibration where supported; it is not an automatic sound detector.

## Technical architecture
React, Vite, React Router, Tailwind CSS v4, Lucide React, browser Web Speech APIs, SpeechSynthesis, and PDF.js. Optional Cloudflare Pages Functions provide image explanation and text simplification. Workers AI requires a configured binding.

## Browser and device requirements
Live Captions requires Web Speech API support and microphone permission. Read Aloud requires SpeechSynthesis. Voice navigation requires opt-in and microphone permission. Vibration depends on device/browser support.

## Privacy and AI processing
Microphone access starts only after activation. Text-to-speech and PDF text extraction run locally in the browser. For scanned PDFs, an opt-in OCR flow may send only a rendered page image to a configured Vision AI endpoint when local OCR cannot read it; the original PDF is not uploaded by that flow. Image explanation and text simplification use optional server-side endpoints. Never put provider secrets in browser code.

## Known limitations
Browser speech APIs vary. Experimental TextDetector OCR is not universally available. The visual alert is a manual preview, not automatic sound detection. Optional AI endpoints depend on deployment configuration. The documented per-isolate rate limit is best-effort, not a globally coordinated quota. README.md and the current implementation are the source of truth.

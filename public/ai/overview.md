# ACCESSIFY — Product overview

ACCESSIFY is an accessibility-focused web application intended to make digital learning and information more inclusive for people with visual, hearing, and reading difficulties.

## Implemented tools
- **Live Captions:** Speech-to-text using the browser Web Speech API where supported, with language selection, pause/resume, auto-scroll, optional timestamps, copy, and text export.
- **Read Aloud:** Browser SpeechSynthesis with playback, voice, speed, progress, and reading-width controls.
- **PDF text extraction:** PDF.js runs locally in the browser, subject to documented file-size and page-count limits.
- **AI Image Explainer:** JPG/JPEG/PNG/WEBP image description interface with validation and optional server-side Vision AI endpoint.
- **Learning Simplifier:** Plain-language rewrites, study notes, and key ideas using optional server-side AI with local formatting fallback.
- **Voice Navigation:** Opt-in English and Hindi spoken commands for route navigation and display preferences.
- **Quick Communication:** English and Hindi ready-made phrases, custom messages, copy, and optional browser speech.
- **Accessibility settings:** Light/dark theme, high contrast, font scaling, reading spacing, reduced motion, and speech preferences.
- **Visual alert preview:** Manual preview and device vibration where supported; it is not an automatic sound detector.

## Technical architecture
React, Vite, React Router, Tailwind CSS v4, Lucide React, browser Web Speech APIs, SpeechSynthesis, and PDF.js. Optional Cloudflare Pages Functions provide image explanation and text simplification. Workers AI requires a configured binding.

## Browser requirements
Live Captions requires Web Speech API support and microphone permission. Read Aloud requires SpeechSynthesis. Voice navigation requires user opt-in and microphone permission. Vibration depends on browser/device support.

## Privacy and AI processing
Microphone access begins only after activation. Text-to-speech and PDF text extraction run locally. For scanned PDFs, an opt-in OCR flow may send only a rendered page image to a configured Vision AI endpoint when local OCR cannot read it; the original PDF is not uploaded by that flow. Image explanation and text simplification send submitted content to optional server-side endpoints when configured. Provider secrets must never be placed in browser code.

## Limitations
Browser speech APIs vary. Experimental TextDetector OCR is not universally available. The visual alert is a manual preview, not automatic sound detection. Optional AI endpoints depend on deployment configuration. Per-isolate rate limiting is best-effort, not a globally coordinated quota. README and current implementation are authoritative.

# ACCESSIFY — Architecture and privacy boundaries

## Components
- React + Vite frontend.
- React Router for navigation.
- Browser Web Speech API for Live Captions and voice commands where supported.
- Browser SpeechSynthesis for Read Aloud and optional phrase playback.
- PDF.js for local PDF text extraction.
- Optional Cloudflare Pages Functions under functions/api/ for image explanation and text simplification.
- Optional Workers AI binding named AI.

## Data-processing boundaries
- Local: PDF text extraction, text-to-speech, and ordinary interface preferences.
- Microphone: starts only after explicit user activation and permission.
- Cloud: submitted images/text may be sent to configured AI endpoints for explanation/simplification.
- Scanned-PDF OCR: only an opt-in rendered page image may be sent to configured Vision AI if local OCR cannot read the page; the original PDF is not uploaded by that flow.

## Security requirements
Never place provider credentials or Cloudflare API tokens in browser code. Keep allowed-origin configuration aligned with actual deployment origins. Validate file signatures, content types, payload sizes, and request origin server-side. Per-isolate in-memory rate limiting is best-effort, not a global quota. Do not use crawler User-Agent strings as authorization.

## Browser compatibility
Speech recognition, speech synthesis, vibration, and experimental TextDetector availability vary by browser and device. Document feature detection and graceful fallbacks.

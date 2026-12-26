# ACCESSIFY — Accessibility Without Boundaries

ACCESSIFY is an AI-powered accessibility web application designed to make digital learning and information more inclusive for people with visual, hearing, and reading difficulties.

## Features

- **Live Captions**: Real-time speech-to-text transcription using the browser Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`), with language selection, pause/resume, auto-scroll, optional timestamps, copy, and `.txt` export.
- **Read Aloud**: Text-to-speech reader using the `SpeechSynthesis` API and local PDF text extraction via `PDF.js` (`pdfjs-dist`), with play/pause/resume/stop, voice & speed controls, progress tracking, and comfortable reading width.
- **AI Image Explainer**: Accessible image description interface supporting JPG, JPEG, PNG, and WEBP (up to 10 MB) with drag-and-drop upload, validation, server-side Vision AI integration, copy, and read-aloud support.
- **Learning Simplifier**: Plain-language rewrites, study notes, and key ideas from educational passages, using an optional server-side AI endpoint with a clearly labelled local formatting fallback.
- **Voice Navigation**: Opt-in English and Hindi spoken commands for route navigation and display preferences (set the selected speech language accordingly).\n- **Quick Communication**: Ready-made English and Hindi phrases, custom messages, copy-to-clipboard, and optional browser text-to-speech for users who prefer or need text-based communication.
- **Accessibility Settings**: Persistent preferences (`localStorage`) for Light/Dark theme, High-Contrast mode, font scaling (`sm`–`xl`), comfortable reading spacing, reduced motion, and default speech settings.

## Tech Stack

- **Frontend**: React, Vite, React Router, Tailwind CSS v4, Lucide React
- **Browser APIs**: Web Speech API (`SpeechRecognition`), `SpeechSynthesis` API
- **PDF Processing**: `pdfjs-dist` (runs locally in the browser)

## Getting Started

### Installation

```powershell
npm.cmd install --legacy-peer-deps
```

### Development

```powershell
npm.cmd run dev
```

### Production Build

```powershell
npm.cmd run build
```

## Environment Variables

To enable AI Image Explainer and AI-assisted Learning Simplifier, configure server-side endpoints:

```env
VITE_VISION_API_URL=https://your-backend.example.com/api/explain-image
VITE_TEXT_SIMPLIFIER_API_URL=https://your-backend.example.com/api/simplify-text
```

No API keys are stored or exposed in frontend code.

## Deployment (Vercel)

This repository includes `vercel.json` for React Router SPA rewrites. Connect the GitHub repository to Vercel, set `VITE_VISION_API_URL` in Project Environment Variables if using a Vision AI backend, and deploy with:

- **Build Command**: `npm run build`
- **Output Directory**: `dist`

## Browser Compatibility

- **Live Captions** requires a browser supporting the Web Speech API (such as Google Chrome or Microsoft Edge) and microphone permission.
- **Read Aloud** requires browser `SpeechSynthesis` support.
- **PDF Extraction** runs locally in modern browsers via `pdfjs-dist`.


## Accessibility and Privacy Enhancements

- Workspace-wide, opt-in voice navigation supports page navigation and display commands. Microphone access begins only after the user activates it.
- Read Aloud includes speech-to-text dictation, with an explicit stop control. Text-to-speech remains local to the browser.
- The dashboard includes a quick communication board with English and Hindi phrases, custom text, copy, and optional speech output. It also includes a manual visual alert preview and device vibration when the browser/device supports it; the preview is not an automatic sound detector.
- Mobile navigation supports Escape-to-close, keyboard focus cycling, and focus restoration to the menu button.
- PDF extraction validates the PDF signature, enforces a 20 MB file limit and a 200-page limit, and processes documents in the browser.
- Local image analysis reports image metadata. Browser OCR is used only where the experimental `TextDetector` API exists; it is not assumed to be available in every browser.
- Scanned PDF OCR is opt-in: browser OCR is tried first where supported. If it cannot read a scanned page, only that rendered page image may be sent to the configured Vision AI endpoint after approval; the original PDF is not uploaded. OCR is capped at 20 pages per document.

## Optional Cloudflare Pages AI Features

The repository includes Pages Functions at `functions/api/explain-image.js` and `functions/api/simplify-text.js`. It validates image signatures and payload sizes, restricts allowed browser origins, applies a per-isolate best-effort request limit, and returns structured accessible descriptions.

To activate semantic image/diagram understanding:

1. In Cloudflare Pages project settings, add a Workers AI binding named `AI` to both Preview and Production environments.
2. Review and accept the model provider's licence and acceptable-use terms in Cloudflare before enabling inference.
3. Review Workers AI usage pricing and configure suitable account-level limits/monitoring before exposing the endpoint publicly.
4. Keep the endpoint's allowed-origin list synchronized with the actual production Vercel and Pages domains.

Image understanding uses `@cf/meta/llama-3.2-11b-vision-instruct`; educational text simplification uses `@cf/meta/llama-3.1-8b-instruct`. Until the `AI` binding is configured, the endpoint returns a clear disabled status and the image tool falls back to local image metadata analysis and Learning Simplifier falls back to local quick formatting. No Cloudflare API token or model secret is placed in browser code.

The in-memory rate limit is best-effort per Worker isolate, not a globally coordinated quota. Add an account-level Cloudflare rate-limiting rule before broad public launch.

## Build and Deployment Validation

GitHub Actions runs a Node 22/26 matrix on Ubuntu and a Windows Node 26 job. CI performs a full dependency audit, checks JSX component imports, tests Vision and text simplification API request validation, builds the production bundle, and smoke-tests production assets, metadata, and SPA routes. Cloudflare Pages preview deployments validate each branch push. Production deployment should only follow successful CI and preview checks plus recorded manual keyboard, screen-reader, microphone, PDF, and image tests.

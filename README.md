# ACCESSIFY — Accessibility Without Boundaries

ACCESSIFY is an accessibility-focused web application designed to make digital learning and everyday communication more inclusive for people with visual, hearing, and reading difficulties.

## Features

- **Live Captions**: Real-time speech-to-text transcription using the browser Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`), with language selection, pause/resume, auto-scroll, optional timestamps, copy, and `.txt` export.
- **Read Aloud**: Text-to-speech reader using the `SpeechSynthesis` API and local PDF text extraction via `PDF.js` (`pdfjs-dist`), with play/pause/resume/stop, voice & speed controls, progress tracking, and comfortable reading width.
- **Image Explainer**: JPG, JPEG, PNG, and WEBP upload (up to 10 MB), preview, copy and read-aloud. Without `VITE_VISION_API_URL`, it reports basic image properties only; object recognition, OCR and diagram interpretation are not included in local mode. A configured server-side Vision AI endpoint is required for richer image descriptions.
- **Smart Document Reader**: Extract selectable PDF text page by page, import TXT files, navigate pages, search across pages and use browser text-to-speech. Scanned-PDF OCR is not included.
- **Accessible Study Companion**: Paste or import TXT study material, adjust reading size and speech speed, listen with browser text-to-speech, and save notes locally. AI-generated summaries are not claimed in this version.
- **Sign Language Learning Studio**: Separate ISL and ASL learning tracks, links to trusted official/educational video resources, browser-local lesson progress, and a short knowledge check. Sign demonstrations are provided by linked sources; ACCESSIFY does not generate or translate signs.
- **Visual Talk**: Two-way communication workspace. Type a message for large on-screen display and optional speech output, or use browser speech recognition to display spoken words as text. Includes quick phrases and language selection. Transcripts are not saved by this page.
- **Emergency Identity Card**: Create a communication and accessibility information card with an optional trusted contact, preview or copy it, and save or clear it in browser-local storage. It does not send information to a server or contact emergency services.
- **Emergency Help Alarm**: Manually activate a repeating browser-generated audible alert, large visual help message and optional vibration; includes an optional countdown and prominent stop control. It does not call emergency services or transmit location.
- **ACCESSIFY CONNECT**: Two-way face-to-face communication workspace with typed large-text messages, optional speech output, browser speech recognition, adjustable display size, quick phrases and copy controls. Language selection sets recognition/output language; automatic translation is not included. Transcripts are not saved by the page.
- **Accessibility Settings & Profiles**: Persistent preferences (`localStorage`) for Light/Dark theme, High-Contrast mode, font scaling (`sm`–`xl`), comfortable reading spacing, reduced motion, and default speech settings. Includes Default, Visual, Hearing, Speech, Reading & Learning, and Combined profiles; individual settings remain editable and switch the active profile to Custom.
- **Accessibility Audit Centre**: Review saved display preferences and browser speech API availability, and complete a locally saved manual keyboard, zoom, labeling and contrast checklist. It does not run an automated WCAG scan or certify conformance.
- **Accessible Workspace Dashboard**: Shows the active accessibility profile, provides a direct settings shortcut, and improves feature-card keyboard focus, touch target sizing, and accessible status descriptions.

## Privacy, Cookies & Data Handling

- The current frontend does not require an account and does not intentionally create first-party advertising, analytics, or sign-in cookies.
- Browser storage is used for accessibility preferences, recent tools (session-only), Study Companion content, sign-language lesson progress, the Emergency Identity Card, and the Accessibility Audit checklist. These items remain in the current browser profile unless the user clears them; they are not automatically synced.
- PDF/TXT processing is performed in the browser. Default Image Explainer mode reads basic image properties locally; a configured `VITE_VISION_API_URL` sends the selected image to that endpoint.
- Microphone-based speech recognition is user-initiated and handled through the browser Web Speech API. Depending on the browser, audio or speech data may be processed by a browser-vendor service.
- The site loads Inter from Google Fonts and is delivered by its hosting provider. Those providers may receive technical request data and are governed by their own policies.
- Read the in-app [Privacy Policy](/privacy) and [Cookies & Browser Storage Notice](/cookies) before using the app with sensitive information. These notices describe the current frontend and should be reviewed when integrations or deployment settings change.

## Tech Stack

- **Frontend**: React, Vite, React Router, Tailwind CSS v4, Lucide React
- **Browser APIs**: Web Speech API (`SpeechRecognition`), `SpeechSynthesis` API, Web Audio API, Vibration API (where supported)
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

To enable AI Image Explainer, configure a server-side Vision AI endpoint:

```env
VITE_VISION_API_URL=https://your-backend.example.com/api/explain-image
```

No API keys are stored or exposed in frontend code.

## Deployment (Vercel)

This repository includes `vercel.json` for React Router SPA rewrites. Connect the GitHub repository to Vercel, set `VITE_VISION_API_URL` in Project Environment Variables if using a Vision AI backend, and deploy with:

- **Build Command**: `npm run build`
- **Output Directory**: `dist`

## Browser Compatibility

- **Live Captions and Visual Talk speech recognition** require a browser supporting the Web Speech API (such as Google Chrome or Microsoft Edge) and microphone permission.
- **Read Aloud and Visual Talk speech output** require browser `SpeechSynthesis` support.
- **Emergency Help Alarm audio** requires Web Audio API support and a user interaction; sound output depends on device settings.
- **PDF Extraction** runs locally in modern browsers via `pdfjs-dist`.
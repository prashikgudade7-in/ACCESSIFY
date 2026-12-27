# ACCESSIFY — User workflows

## Live Captions
1. Open Live Captions.
2. Select a supported language and explicitly grant microphone permission.
3. The browser speech-recognition API transcribes speech where supported.
4. Pause/resume, review, copy, or export the transcript.
Microphone access must not begin before user activation.

## Read Aloud and PDF
1. Enter text or select a PDF.
2. PDF.js extracts text locally in the browser within documented file/page limits.
3. Browser SpeechSynthesis reads the selected text.
4. Use playback, voice, speed, and progress controls where supported.
The normal local text-extraction flow does not upload the original PDF.

## Image explanation
1. Select a supported image.
2. The interface validates type and size.
3. If the optional server-side Vision AI endpoint is configured, the submitted image is sent to that endpoint for explanation.
4. If the AI binding is unavailable, the app reports disabled status and may fall back to local image metadata analysis.
Users should understand when content leaves their device.

## Learning Simplifier
The user submits educational text. When configured, the optional server-side AI endpoint processes it. Otherwise, a clearly labelled local formatting fallback is used.

## Voice Navigation and Quick Communication
Voice navigation is opt-in and requires microphone permission. Quick Communication provides English/Hindi phrases and custom text, with copy and optional browser speech.

## Visual alert
The visual alert is a manual preview with vibration where supported. It is not an automatic sound detector.

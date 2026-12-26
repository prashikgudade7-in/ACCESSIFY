# ACCESSIFY deployment-readiness checklist

This checklist distinguishes completed automation from account-level and real-browser checks that cannot be proven by a production build alone.

## Repository and CI

- [x] Build with Node.js 22 and `npm ci`.
- [x] Run full dependency audit (`npm audit --audit-level=high`).
- [x] Run Vision API and text simplification API tests (`npm run test:api`).
- [x] Test local Learning Simplifier fallback modes (plain language formatting, study notes, key points).
- [x] Build the Vite production bundle (`npm run build`).
- [x] Serve the built bundle and smoke-test app assets and SPA routes (`npm run test:smoke`).
- [ ] Complete manual assistive-technology and device testing before release.

On Windows PowerShell, use `npm.cmd` if script execution policy blocks the `npm` shim:

```powershell
npm.cmd ci
npm.cmd run test:api
npm.cmd run build
npm.cmd run test:smoke
```

## Cloudflare Pages

Current project settings:
- Framework: Vite
- Build command: `npm run build`
- Output directory: `dist`
- Production branch: `main`
- Pages Functions: `functions/api/explain-image.js`, `functions/api/simplify-text.js`

Before enabling hosted Vision AI or text simplification:
1. In Pages Settings, add the Workers AI binding named `AI` to both Preview and Production.
2. Review the Meta Llama 3.2 Vision licence and acceptable-use terms with the account owner. The first model request requires explicit acceptance; do not automate or skip this step.
3. Review model pricing and configure account usage alerts/limits.
4. Add edge-level rate limits for `/api/explain-image` and `/api/simplify-text`. The code's in-memory limiter is only best-effort per Worker isolate and is not a global quota.
5. Redeploy Preview and verify an image fixture before enabling the Production binding.

Until these steps are completed, the endpoint intentionally returns a disabled status and the frontend falls back to local image metadata/browser OCR where supported.

## Vercel

Configured project settings:
- Framework: Vite
- Install command: `npm ci`
- Build command: `npm run build`
- Output directory: `dist`
- Node.js: 22
- `VITE_VISION_API_URL`: Cloudflare Pages Vision endpoint, configured for Preview and Production.
- `VITE_TEXT_SIMPLIFIER_API_URL`: Cloudflare Pages text endpoint, configured for Preview and Production.
- `VITE_TEXT_SIMPLIFIER_API_URL`: Cloudflare Pages text endpoint, configured for Preview and Production.

The current Vercel Hobby deployment quota blocked new deployment creation during this work. Retry a Preview deployment after the account quota resets. Do not change billing or plan settings without the account owner's decision.

All `VITE_*` variables are public browser values. Never put API tokens, private keys, or model credentials in them.

## Manual accessibility and functional QA

### Keyboard and screen reader
- [ ] Complete the whole application using only Tab, Shift+Tab, Enter, Space, and Escape.
- [ ] Confirm visible focus, skip links, mobile menu focus trap, Escape close, and focus restoration.
- [ ] Test route changes with NVDA + Firefox/Chrome on Windows.
- [ ] Confirm page headings receive focus after in-app navigation.
- [ ] Verify live captions are announced without excessive repeated announcements.

### Communication
- [ ] Test microphone permission granted, denied, and revoked.
- [ ] Test Live Captions and dictation in English and Hindi.
- [ ] Test browser speech voices, pause/resume/stop, and unavailable speech APIs.
- [ ] Test Quick Communication phrase selection, custom text, copy, and speech output.
- [ ] Verify the visual alert is understood as a manual preview, not automatic sound monitoring.

### Documents and images
- [ ] Test a selectable-text PDF, a scanned PDF, a password-protected PDF, a damaged PDF, and PDFs at the size/page limits.
- [ ] Confirm scanned-page OCR does not send any image until the user approves it.
- [ ] Test local browser OCR where supported and remote OCR only after the Vision AI binding is enabled.
- [ ] Test valid JPG, PNG, and WEBP images, mismatched MIME types, oversized files, and excessive pixel dimensions.
- [ ] Verify image descriptions, text extraction, diagram explanations, and simplified explanations against known fixtures.

### Responsive and browser checks
- [ ] Test mobile widths without horizontal overflow.
- [ ] Test 200% zoom, high contrast, reduced motion, and large text.
- [ ] Test current Chrome and Edge; then Firefox and Safari for graceful unsupported-feature fallbacks.
- [ ] Check privacy disclosures match the actual deployment's configured services.

## Release criteria

Do not mark the app production-ready until:
- latest GitHub Actions checks pass;
- the latest Cloudflare Preview deployment succeeds;
- manual accessibility/browser checks are recorded;
- Workers AI is either deliberately configured with limits and licence acceptance or clearly left disabled;
- a new Vercel Preview deployment succeeds;
- the PR is reviewed and merged, followed by verification of the production deployment.

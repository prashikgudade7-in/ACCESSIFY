# ACCESSIFY — API and integration notes

## Optional Pages Functions
- POST /api/explain-image — optional server-side image explanation endpoint.
- POST /api/simplify-text — optional server-side educational text simplification endpoint.

These endpoints depend on Cloudflare Pages Functions configuration and a Workers AI binding named AI. Until configured, the app should clearly report the disabled state and use its documented local fallback where available.

## Data sent to endpoints
- Image explanation receives the image submitted by the user.
- Text simplification receives the educational text submitted by the user.
- Scanned-PDF OCR fallback may send only a rendered page image after user opt-in when local OCR cannot read the page.

The interface must make cloud processing understandable. Never include provider secrets in browser code.

No anonymous privileged API or MCP server is provided. Crawlers may read public documentation and public marketing pages only. User-Agent identity does not authorize microphone access, private uploads, or backend operations.

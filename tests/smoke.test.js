import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';

const origin = 'http://127.0.0.1:4173';
let previewServer;

async function waitForPreview() {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    try {
      const response = await fetch(origin);
      if (response.ok) return response;
    } catch {
      // Vite preview is still starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error('Vite preview server did not become ready within 10 seconds.');
}

test('production preview serves the app shell, built assets, and SPA routes', async () => {
  previewServer = spawn(
    process.execPath,
    ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', '4173', '--strictPort'],
    { stdio: 'ignore', env: process.env }
  );

  const response = await waitForPreview();
  const html = await response.text();
  assert.match(html, /<div id="root"><\/div>/);
  assert.match(html, /<title>ACCESSIFY/i);
  assert.match(html, /rel="canonical"/);
  assert.match(html, /application\/ld\+json/);
  assert.match(html, /rel="manifest"/);

  const scriptPath = html.match(/<script[^>]+src="([^"]+)"/)?.[1];
  assert.ok(scriptPath, 'production HTML should reference a built JavaScript entry');
  const scriptResponse = await fetch(new URL(scriptPath, origin));
  assert.equal(scriptResponse.status, 200);
  assert.equal(scriptResponse.headers.get('content-type')?.includes('javascript'), true);
  assert.equal((await scriptResponse.text()).includes('sourceMappingURL='), false, 'production bundle should not expose source-map references');

  const stylesheetPath = html.match(/<link[^>]+href="([^"]+\.css)"/)?.[1];
  if (stylesheetPath) {
    const stylesheetResponse = await fetch(new URL(stylesheetPath, origin));
    assert.equal(stylesheetResponse.status, 200);
  }


  for (const asset of ['/robots.txt', '/sitemap.xml', '/site.webmanifest', '/favicon.svg']) {
    const assetResponse = await fetch(new URL(asset, origin));
    assert.equal(assetResponse.status, 200, `${asset} should be served by the production build`);
  }

  for (const route of ['/dashboard', '/captions', '/read-aloud', '/image-explainer', '/simplifier', '/settings', '/about', '/docs', '/privacy', '/cookies', '/this-route-does-not-exist']) {
    const routeResponse = await fetch(new URL(route, origin));
    assert.equal(routeResponse.status, 200, `SPA route ${route} should serve the app shell`);
    assert.match(await routeResponse.text(), /<div id="root"><\/div>/);
  }
});

after(() => {
  if (previewServer && !previewServer.killed) previewServer.kill('SIGTERM');
});

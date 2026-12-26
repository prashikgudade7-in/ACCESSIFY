import test from 'node:test';
import assert from 'node:assert/strict';
import { onRequestOptions, onRequestPost } from '../functions/api/explain-image.js';

const pngSignatureBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/6XcAAAAASUVORK5CYII=';
const oversizedPngBase64 = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
  0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
  0x00, 0x01, 0x86, 0xa0, 0x00, 0x01, 0x86, 0xa0,
]).toString('base64');

function makeRequest({ origin = 'https://preview-123.accessify.pages.dev', body, contentType = 'application/json', ip = '198.51.100.10' } = {}) {
  return new Request('https://accessify.pages.dev/api/explain-image', {
    method: 'POST',
    headers: {
      origin,
      'content-type': contentType,
      'cf-connecting-ip': ip,
    },
    body: JSON.stringify(body ?? {
      imageBase64: pngSignatureBase64,
      mimeType: 'image/png',
    }),
  });
}

test('accepts an allowed Pages preview origin and returns bounded structured output', async () => {
  let called = false;
  const response = await onRequestPost({
    request: makeRequest({ ip: '198.51.100.11' }),
    env: {
      AI: {
        run: async (model, input) => {
          called = true;
          assert.equal(model, '@cf/meta/llama-3.2-11b-vision-instruct');
          assert.match(input.image, /^data:image\/png;base64,/);
          return {
            response: JSON.stringify({
              description: 'A labelled science diagram.',
              simpleExplanation: 'It explains a process.',
              visualDetails: 'Three connected stages.',
              detectedText: 'Stage 1',
              mainObjects: ['diagram'],
            }),
          };
        },
      },
    },
  });

  assert.equal(response.status, 200);
  assert.equal(response.headers.get('strict-transport-security'), 'max-age=31536000; includeSubDomains');
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(response.headers.get('x-frame-options'), 'DENY');
  assert.equal(response.headers.get('access-control-allow-origin'), 'https://preview-123.accessify.pages.dev');
  assert.equal(called, true);
  const data = await response.json();
  assert.equal(data.description, 'A labelled science diagram.');
  assert.deepEqual(data.mainObjects, ['diagram']);
});

test('allows the configured Vercel main deployment origin', async () => {
  const response = await onRequestPost({
    request: makeRequest({ origin: 'https://accessify-git-main-mindverse2.vercel.app', ip: '198.51.100.17' }),
    env: { AI: { run: async () => ({ response: 'ok' }) } },
  });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('access-control-allow-origin'), 'https://accessify-git-main-mindverse2.vercel.app');
});

test('allows ACCESSIFY Vercel preview deployment hostnames', async () => {
  const origin = 'https://accessify-git-feat-reliability-and-upload-hardening-mindverse2.vercel.app';
  const response = await onRequestPost({
    request: makeRequest({ origin, ip: '198.51.100.18' }),
    env: { AI: { run: async () => ({ response: 'ok' }) } },
  });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('access-control-allow-origin'), origin);
});

test('rejects origins outside the ACCESSIFY deployment domains', async () => {
  const response = await onRequestPost({
    request: makeRequest({ origin: 'https://unrelated.example', ip: '198.51.100.12' }),
    env: { AI: { run: async () => { throw new Error('must not run'); } } },
  });
  assert.equal(response.status, 403);
});

test('rejects non-JSON requests', async () => {
  const response = await onRequestPost({
    request: makeRequest({ contentType: 'text/plain', ip: '198.51.100.13' }),
    env: { AI: { run: async () => { throw new Error('must not run'); } } },
  });
  assert.equal(response.status, 415);
});

test('rejects unsupported image MIME types, mismatched signatures, and unsafe dimensions', async () => {
  const unsupported = await onRequestPost({
    request: makeRequest({
      body: { imageBase64: pngSignatureBase64, mimeType: 'image/gif' },
      ip: '198.51.100.14',
    }),
    env: { AI: { run: async () => { throw new Error('must not run'); } } },
  });
  assert.equal(unsupported.status, 400);

  const mismatch = await onRequestPost({
    request: makeRequest({
      body: { imageBase64: 'AAAAAA==', mimeType: 'image/png' },
      ip: '198.51.100.15',
    }),
    env: { AI: { run: async () => { throw new Error('must not run'); } } },
  });
  assert.equal(mismatch.status, 400);

  const oversizedDimensions = await onRequestPost({
    request: makeRequest({
      body: {
        imageBase64: oversizedPngBase64,
        mimeType: 'image/png',
      },
      ip: '198.51.100.19',
    }),
    env: { AI: { run: async () => { throw new Error('must not run'); } } },
  });
  assert.equal(oversizedDimensions.status, 400);

});

test('accepts dimension-checked JPEG and WebP image headers', async () => {
  const jpeg = Buffer.from([
    0xff, 0xd8, 0xff, 0xc0, 0x00, 0x11, 0x08,
    0x00, 0x01, 0x00, 0x01, 0x03,
    0x01, 0x11, 0x00, 0x02, 0x11, 0x00, 0x03, 0x11, 0x00,
  ]).toString('base64');
  const webp = Buffer.from([
    0x52, 0x49, 0x46, 0x46, 0x16, 0x00, 0x00, 0x00,
    0x57, 0x45, 0x42, 0x50, 0x56, 0x50, 0x38, 0x58,
    0x0a, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
    0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
  ]).toString('base64');

  for (const [mimeType, imageBase64, ip] of [
    ['image/jpeg', jpeg, '198.51.100.31'],
    ['image/webp', webp, '198.51.100.32'],
  ]) {
    const response = await onRequestPost({
      request: makeRequest({ body: { imageBase64, mimeType }, ip }),
      env: { AI: { run: async () => ({ response: 'valid image accepted' }) } },
    });
    assert.equal(response.status, 200, `${mimeType} should pass header and dimension validation`);
  }
});

test('returns a clear disabled response when the AI binding is absent', async () => {
  const response = await onRequestPost({
    request: makeRequest({ ip: '198.51.100.16' }),
    env: {},
  });
  assert.equal(response.status, 503);
  assert.equal((await response.json()).code, 'AI_BINDING_NOT_CONFIGURED');
});

test('rejects malformed JSON before invoking the model', async () => {
  const response = await onRequestPost({
    request: new Request('https://accessify.pages.dev/api/explain-image', {
      method: 'POST',
      headers: {
        origin: 'https://preview-123.accessify.pages.dev',
        'content-type': 'application/json',
        'cf-connecting-ip': '198.51.100.21',
      },
      body: '{',
    }),
    env: { AI: { run: async () => { throw new Error('must not run'); } } },
  });
  assert.equal(response.status, 400);
});

test('rejects oversized requests using the declared content length', async () => {
  const response = await onRequestPost({
    request: new Request('https://accessify.pages.dev/api/explain-image', {
      method: 'POST',
      headers: {
        origin: 'https://preview-123.accessify.pages.dev',
        'content-type': 'application/json',
        'content-length': '15000000',
        'cf-connecting-ip': '198.51.100.22',
      },
      body: '{}',
    }),
    env: { AI: { run: async () => { throw new Error('must not run'); } } },
  });
  assert.equal(response.status, 413);
});

test('enforces the per-isolate request limit for a single client key', async () => {
  const ip = '198.51.100.23';
  const responses = [];
  for (let index = 0; index < 9; index += 1) {
    responses.push(await onRequestPost({
      request: makeRequest({ ip }),
      env: {},
    }));
  }
  assert.equal(responses.slice(0, 8).every((response) => response.status === 503), true);
  assert.equal(responses[8].status, 429);
});

test('answers preflight only for allowed origins', async () => {
  const allowed = await onRequestOptions({
    request: new Request('https://accessify.pages.dev/api/explain-image', {
      method: 'OPTIONS',
      headers: { origin: 'https://preview-123.accessify.pages.dev' },
    }),
  });
  assert.equal(allowed.status, 204);

  const denied = await onRequestOptions({
    request: new Request('https://accessify.pages.dev/api/explain-image', {
      method: 'OPTIONS',
      headers: { origin: 'https://unrelated.example' },
    }),
  });
  assert.equal(denied.status, 403);
});

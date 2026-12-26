import test from 'node:test';
import assert from 'node:assert/strict';
import { onRequestOptions, onRequestPost } from '../functions/api/simplify-text.js';

function makeRequest({ origin = 'https://preview-123.accessify.pages.dev', body, contentType = 'application/json', ip = '198.51.100.40' } = {}) {
  return new Request('https://accessify.pages.dev/api/simplify-text', {
    method: 'POST',
    headers: {
      origin,
      'content-type': contentType,
      'cf-connecting-ip': ip,
    },
    body: JSON.stringify(body ?? {
      text: 'Photosynthesis is the process by which green plants convert light energy into chemical energy.',
      mode: 'simple',
    }),
  });
}

test('simplifies educational text and returns structured study support', async () => {
  let called = false;
  const response = await onRequestPost({
    request: makeRequest({ ip: '198.51.100.41' }),
    env: {
      AI: {
        run: async (model, input) => {
          called = true;
          assert.equal(model, '@cf/meta/llama-3.1-8b-instruct');
          assert.match(input.messages[1].content, /Source passage/);
          return {
            response: JSON.stringify({
              simplifiedText: 'Plants use light to make their own food.',
              keyPoints: ['Light provides energy.', 'Plants store energy in chemical form.'],
              importantTerms: ['Photosynthesis'],
            }),
          };
        },
      },
    },
  });
  assert.equal(response.status, 200);
  assert.equal(called, true);
  const data = await response.json();
  assert.equal(data.simplifiedText, 'Plants use light to make their own food.');
  assert.equal(data.keyPoints.length, 2);
  assert.deepEqual(data.importantTerms, ['Photosynthesis']);
});

test('rejects origins outside ACCESSIFY deployment domains', async () => {
  const response = await onRequestPost({
    request: makeRequest({ origin: 'https://unrelated.example', ip: '198.51.100.42' }),
    env: { AI: { run: async () => { throw new Error('must not run'); } } },
  });
  assert.equal(response.status, 403);
});

test('rejects non-JSON requests and malformed JSON', async () => {
  const contentType = await onRequestPost({
    request: makeRequest({ contentType: 'text/plain', ip: '198.51.100.43' }),
    env: { AI: { run: async () => { throw new Error('must not run'); } } },
  });
  assert.equal(contentType.status, 415);

  const malformed = await onRequestPost({
    request: new Request('https://accessify.pages.dev/api/simplify-text', {
      method: 'POST',
      headers: {
        origin: 'https://preview-123.accessify.pages.dev',
        'content-type': 'application/json',
        'cf-connecting-ip': '198.51.100.44',
      },
      body: '{',
    }),
    env: { AI: { run: async () => { throw new Error('must not run'); } } },
  });
  assert.equal(malformed.status, 400);
});

test('validates required text and enforces text length limits', async () => {
  const empty = await onRequestPost({
    request: makeRequest({ body: { text: '   ' }, ip: '198.51.100.45' }),
    env: { AI: { run: async () => { throw new Error('must not run'); } } },
  });
  assert.equal(empty.status, 400);

  const oversized = await onRequestPost({
    request: makeRequest({ body: { text: 'x'.repeat(20001) }, ip: '198.51.100.46' }),
    env: { AI: { run: async () => { throw new Error('must not run'); } } },
  });
  assert.equal(oversized.status, 413);
});

test('returns a clear disabled response when Workers AI is not bound', async () => {
  const response = await onRequestPost({
    request: makeRequest({ ip: '198.51.100.47' }),
    env: {},
  });
  assert.equal(response.status, 503);
  assert.equal((await response.json()).code, 'AI_BINDING_NOT_CONFIGURED');
});

test('answers preflight only for allowed origins', async () => {
  const allowed = await onRequestOptions({
    request: new Request('https://accessify.pages.dev/api/simplify-text', {
      method: 'OPTIONS',
      headers: { origin: 'https://preview-123.accessify.pages.dev' },
    }),
  });
  assert.equal(allowed.status, 204);

  const denied = await onRequestOptions({
    request: new Request('https://accessify.pages.dev/api/simplify-text', {
      method: 'OPTIONS',
      headers: { origin: 'https://unrelated.example' },
    }),
  });
  assert.equal(denied.status, 403);
});

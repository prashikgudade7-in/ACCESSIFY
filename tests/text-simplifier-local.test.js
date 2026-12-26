import test from 'node:test';
import assert from 'node:assert/strict';
import { localSimplification } from '../src/services/textSimplifierLocal.js';

test('plain-language fallback applies only bounded common-word substitutions', () => {
  const result = localSimplification('Plants utilize light. Therefore, they obtain energy.', 'simple');
  assert.equal(result.source, 'local');
  assert.match(result.simplifiedText, /Plants use light/);
  assert.match(result.simplifiedText, /So,? they get energy/);
  assert.match(result.notice, /No AI meaning analysis/);
});

test('study notes preserve source sentences in order', () => {
  const result = localSimplification('First idea. Second idea. Third idea.', 'notes');
  assert.equal(result.simplifiedText, '• First idea.\n• Second idea.\n• Third idea.');
  assert.deepEqual(result.keyPoints, ['First idea.', 'Second idea.', 'Third idea.']);
});

test('key points are capped at six source sentences', () => {
  const source = Array.from({ length: 9 }, (_, index) => `Point ${index + 1}.`).join(' ');
  const result = localSimplification(source, 'key-points');
  assert.equal(result.keyPoints.length, 6);
  assert.match(result.simplifiedText, /Point 6/);
  assert.doesNotMatch(result.simplifiedText, /Point 7/);
});

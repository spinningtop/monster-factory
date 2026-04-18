import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seededRand, hashStr } from '../js/utils.js';

test('seededRand returns same value for same seed and index', () => {
  assert.equal(seededRand(12345, 0), seededRand(12345, 0));
});

test('seededRand returns different values for different indices', () => {
  assert.notEqual(seededRand(12345, 0), seededRand(12345, 1));
});

test('seededRand respects min/max bounds', () => {
  for (let i = 0; i < 100; i++) {
    const v = seededRand(i, 0, -5, 5);
    assert.ok(v >= -5 && v <= 5, `out of bounds: ${v}`);
  }
});

test('hashStr returns same number for same string', () => {
  assert.equal(hashStr('hello'), hashStr('hello'));
});

test('hashStr returns different numbers for different strings', () => {
  assert.notEqual(hashStr('abc'), hashStr('xyz'));
});

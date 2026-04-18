import { test } from 'node:test';
import assert from 'node:assert/strict';
import { encodeMonster, decodeMonster } from '../js/monster.js';

const sample = {
  name: '追剧僵尸龙',
  description: '一只沉迷追剧的僵尸龙',
  emoji: '🐉',
  stats: { atk: 45, def: 20, spd: 8, weird: 82, lucky: 45 },
  skills: [
    { name: '追剧恍惚', effect: '使对方集中力-30%' },
    { name: '外卖召唤', effect: '范围攻击×1.5' },
    { name: '假装没看见', effect: '40%回避' }
  ],
  weakness: '火属性+200%',
  catchphrase: '等等，谁是凶手？',
  hp: 100
};

test('encodeMonster returns a non-empty string', () => {
  const encoded = encodeMonster(sample);
  assert.ok(typeof encoded === 'string' && encoded.length > 0);
});

test('decodeMonster round-trips correctly', () => {
  const decoded = decodeMonster(encodeMonster(sample));
  assert.deepEqual(decoded, sample);
});

test('decodeMonster returns null for invalid input', () => {
  assert.equal(decodeMonster('not-valid-base64!!!'), null);
});

test('encodeMonster handles Chinese characters', () => {
  const decoded = decodeMonster(encodeMonster(sample));
  assert.equal(decoded.name, '追剧僵尸龙');
  assert.equal(decoded.catchphrase, '等等，谁是凶手？');
});

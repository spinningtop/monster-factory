import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runBattle } from '../js/battle.js';

const monsterA = {
  name: '僵尸龙', emoji: '🐉',
  stats: { atk: 60, def: 20, spd: 30, weird: 50, lucky: 40 },
  skills: [{ name: '火焰', effect: '' }, { name: '爪击', effect: '' }, { name: '嘶吼', effect: '' }],
  hp: 100
};
const monsterB = {
  name: '打工人', emoji: '💼',
  stats: { atk: 40, def: 40, spd: 50, weird: 30, lucky: 40 },
  skills: [{ name: '加班', effect: '' }, { name: '日报', effect: '' }, { name: '摸鱼', effect: '' }],
  hp: 100
};

test('runBattle returns object with rounds, winner, loser', () => {
  const result = runBattle(monsterA, monsterB);
  assert.ok(Array.isArray(result.rounds));
  assert.equal(result.rounds.length, 5);
  assert.ok(result.winner);
  assert.ok(result.loser);
});

test('runBattle is deterministic — same result each call', () => {
  const r1 = runBattle(monsterA, monsterB);
  const r2 = runBattle(monsterA, monsterB);
  assert.equal(r1.winner.name, r2.winner.name);
  assert.deepEqual(r1.rounds.map(r => r.damageA), r2.rounds.map(r => r.damageA));
});

test('HP never goes below 0', () => {
  const result = runBattle(monsterA, monsterB);
  result.rounds.forEach(r => {
    assert.ok(r.hpA >= 0);
    assert.ok(r.hpB >= 0);
  });
});

test('winner has higher final HP than loser (or LUCKY tiebreak)', () => {
  const result = runBattle(monsterA, monsterB);
  const lastRound = result.rounds[result.rounds.length - 1];
  const winnerHp = result.winner.name === monsterA.name ? lastRound.hpA : lastRound.hpB;
  const loserHp = result.winner.name === monsterA.name ? lastRound.hpB : lastRound.hpA;
  assert.ok(winnerHp >= loserHp);
});

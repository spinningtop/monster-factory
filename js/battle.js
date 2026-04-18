import { seededRand, hashStr } from './utils.js';

export function runBattle(monsterA, monsterB) {
  const seed = hashStr(monsterA.name + monsterB.name);
  let hpA = 100, hpB = 100;
  const rounds = [];

  for (let i = 0; i < 5; i++) {
    const spdA = monsterA.stats.spd, spdB = monsterB.stats.spd;
    const aGoesFirst = spdA >= spdB;

    // Damage A deals to B
    const randA = seededRand(seed, i * 10, -5, 5);
    const critA = seededRand(seed, i * 10 + 1, 0, 199) < monsterA.stats.lucky;
    const weirdA = seededRand(seed, i * 10 + 2, 0, 199) < monsterA.stats.weird;
    const evadeB = Math.abs(spdB - spdA) > 20 && spdB > spdA
      ? seededRand(seed, i * 10 + 3, 0, 9) < 1  // 10% evade
      : false;
    let dmgA = Math.max(1, monsterA.stats.atk - monsterB.stats.def * 0.5 + randA);
    if (critA) dmgA *= 2;
    if (evadeB) dmgA = 0;

    // Damage B deals to A
    const randB = seededRand(seed, i * 10 + 4, -5, 5);
    const critB = seededRand(seed, i * 10 + 5, 0, 199) < monsterB.stats.lucky;
    const weirdB = seededRand(seed, i * 10 + 6, 0, 199) < monsterB.stats.weird;
    const evadeA = Math.abs(spdA - spdB) > 20 && spdA > spdB
      ? seededRand(seed, i * 10 + 7, 0, 9) < 1
      : false;
    let dmgB = Math.max(1, monsterB.stats.atk - monsterA.stats.def * 0.5 + randB);
    if (critB) dmgB *= 2;
    if (evadeA) dmgB = 0;

    // Resolve in SPD order
    if (aGoesFirst) {
      hpB = Math.max(0, hpB - Math.round(dmgA));
      hpA = Math.max(0, hpA - Math.round(dmgB));
    } else {
      hpA = Math.max(0, hpA - Math.round(dmgB));
      hpB = Math.max(0, hpB - Math.round(dmgA));
    }

    // Pick which skill fired (based on weird trigger)
    const skillIdxA = weirdA ? seededRand(seed, i * 10 + 8, 0, 2) : 0;
    const skillIdxB = weirdB ? seededRand(seed, i * 10 + 9, 0, 2) : 0;

    rounds.push({
      round: i + 1,
      hpA, hpB,
      damageA: Math.round(dmgA),
      damageB: Math.round(dmgB),
      critA, critB, weirdA, weirdB, evadeA, evadeB,
      aGoesFirst,
      skillA: monsterA.skills[skillIdxA % monsterA.skills.length],
      skillB: monsterB.skills[skillIdxB % monsterB.skills.length],
    });
  }

  const lastRound = rounds[rounds.length - 1];
  let winner, loser;
  if (lastRound.hpA > lastRound.hpB) {
    winner = monsterA; loser = monsterB;
  } else if (lastRound.hpB > lastRound.hpA) {
    winner = monsterB; loser = monsterA;
  } else {
    // Tiebreak: higher LUCKY wins
    winner = monsterA.stats.lucky >= monsterB.stats.lucky ? monsterA : monsterB;
    loser = winner === monsterA ? monsterB : monsterA;
  }

  return { rounds, winner, loser, finalHpA: lastRound.hpA, finalHpB: lastRound.hpB };
}

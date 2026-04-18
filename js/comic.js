// js/comic.js

export function renderMonsterCard(monster) {
  const statsHtml = [
    ['⚔️', 'ATK', monster.stats.atk],
    ['🛡️', 'DEF', monster.stats.def],
    ['💨', 'SPD', monster.stats.spd],
    ['🌀', 'WEIRD', monster.stats.weird],
    ['🍀', 'LUCKY', monster.stats.lucky],
  ].map(([icon, lbl, val]) => `
    <div class="stat">
      <div class="val">${val}</div>
      <div class="lbl">${icon}${lbl}</div>
    </div>`).join('');

  const skillsHtml = monster.skills.map(s => `
    <div class="skill">
      <span class="skill-name">【${s.name}】</span> ${s.effect}
    </div>`).join('');

  return `
    <div class="monster-card">
      <div class="name">${monster.emoji} ${monster.name}</div>
      <div class="catchphrase">「${monster.catchphrase}」</div>
      <div class="stats-grid">${statsHtml}</div>
      <div class="skills">${skillsHtml}</div>
      <div class="weakness">弱点：${monster.weakness}</div>
    </div>`;
}

export function renderBattleReport(monsterA, monsterB, battleResult, narration) {
  const winner = battleResult.winner;
  const loser = battleResult.loser;

  const bannerHtml = `
    <div class="comic-winner-banner">
      <div class="winner-label">🏆 胜者</div>
      <div class="winner-name">${winner.emoji} ${winner.name}</div>
      <div class="loser-epitaph">${loser.emoji} ${loser.name}：「${narration.loserEpitaph}」</div>
    </div>`;

  const panelsHtml = battleResult.rounds.map((round, i) => {
    const n = narration.rounds[i] || {};
    const hpPctA = round.hpA;
    const hpPctB = round.hpB;
    const speakerIsA = round.damageA >= round.damageB;
    const speakerMonster = speakerIsA ? monsterA : monsterB;

    return `
      <div class="comic-panel">
        <div class="panel-header">第 ${round.round} 回合 · ${n.action || ''}</div>
        <div class="panel-combatants">
          <div class="combatant">
            <div class="emoji">${monsterA.emoji}</div>
            <div class="cname">${monsterA.name}</div>
            <div class="hp-bar-wrap">
              <div class="hp-bar ${monsterA === winner ? 'green' : 'red'}" style="width:${hpPctA}%"></div>
            </div>
            <div class="hp-val">HP ${round.hpA}</div>
          </div>
          <div class="vs-label">⚔️</div>
          <div class="combatant">
            <div class="emoji">${monsterB.emoji}</div>
            <div class="cname">${monsterB.name}</div>
            <div class="hp-bar-wrap">
              <div class="hp-bar ${monsterB === winner ? 'green' : 'red'}" style="width:${hpPctB}%"></div>
            </div>
            <div class="hp-val">HP ${round.hpB}</div>
          </div>
        </div>
        <div class="panel-narration">
          <span class="quote">${speakerMonster.emoji}「${n.quote || ''}」</span>
          <div class="commentary">📢 ${n.commentary || ''}</div>
        </div>
      </div>`;
  }).join('');

  return bannerHtml + panelsHtml;
}

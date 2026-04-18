// js/ui.js
import { generateMonster, generateBattleNarration } from './api.js';
import { encodeMonster, getChallengerFromUrl, validateMonster } from './monster.js';
import { runBattle } from './battle.js';
import { renderMonsterCard, renderBattleReport } from './comic.js';

// --- View switching ---
function showView(id) {
  document.querySelectorAll('.view').forEach(v => {
    v.classList.toggle('hidden', v.id !== id);
    v.classList.toggle('active', v.id === id);
  });
}

// --- State ---
let myMonster = null;
let opponentMonster = null;

// --- View 1: Create ---
const btnGenerate = document.getElementById('btn-generate');
const btnShare = document.getElementById('btn-share');
const monsterDescEl = document.getElementById('monster-desc');
const monsterCardEl = document.getElementById('monster-card');
const shareResultEl = document.getElementById('share-result');

btnGenerate.addEventListener('click', async () => {
  const desc = monsterDescEl.value.trim();
  if (!desc) return;
  btnGenerate.disabled = true;
  btnGenerate.textContent = '召唤中...';
  try {
    const monster = await generateMonster(desc);
    if (!validateMonster(monster)) throw new Error('Invalid monster data');
    myMonster = monster;
    monsterCardEl.innerHTML = renderMonsterCard(monster);
    monsterCardEl.classList.remove('hidden');
    btnShare.classList.remove('hidden');
  } catch (e) {
    alert('召唤失败，请重试：' + e.message);
  } finally {
    btnGenerate.disabled = false;
    btnGenerate.textContent = '✨ 召唤怪兽';
  }
});

btnShare.addEventListener('click', () => {
  if (!myMonster) return;
  const encoded = encodeMonster(myMonster);
  const url = `${location.origin}${location.pathname}?challenger=${encoded}`;

  const shareBox = document.createElement('div');
  shareBox.className = 'share-box';
  shareBox.innerHTML = `<strong>你的挑战链接：</strong><br><a href="${encodeURI(url)}" target="_blank">${url}</a><br><br>`;

  const copyBtn = document.createElement('button');
  copyBtn.textContent = '📋 复制链接';
  copyBtn.addEventListener('click', () =>
    navigator.clipboard.writeText(url).then(() => alert('已复制！'))
  );
  shareBox.appendChild(copyBtn);

  shareResultEl.innerHTML = '';
  shareResultEl.appendChild(shareBox);
  shareResultEl.classList.remove('hidden');
});

// --- View 2: Challenge ---
const btnBattle = document.getElementById('btn-battle');
const challengerDescEl = document.getElementById('challenger-desc');
const battleLoadingEl = document.getElementById('battle-loading');
const opponentCardEl = document.getElementById('opponent-card');

function initChallengeView() {
  const candidate = getChallengerFromUrl();
  if (!candidate || !validateMonster(candidate)) return;
  opponentMonster = candidate;
  showView('view-challenge');
  opponentCardEl.innerHTML = renderMonsterCard(opponentMonster);
}

btnBattle.addEventListener('click', async () => {
  const desc = challengerDescEl.value.trim();
  if (!desc || !opponentMonster) return;
  btnBattle.disabled = true;
  battleLoadingEl.classList.remove('hidden');
  try {
    myMonster = await generateMonster(desc);
    if (!validateMonster(myMonster)) throw new Error('Invalid monster');
    const battleResult = runBattle(opponentMonster, myMonster);
    const narration = await generateBattleNarration(opponentMonster, myMonster, battleResult);
    const comicEl = document.getElementById('comic-container');
    comicEl.innerHTML = renderBattleReport(opponentMonster, myMonster, battleResult, narration);
    showView('view-report');
  } catch (e) {
    alert('对战失败，请重试：' + e.message);
  } finally {
    btnBattle.disabled = false;
    battleLoadingEl.classList.add('hidden');
  }
});

// --- View 3: Report ---
document.getElementById('btn-screenshot').addEventListener('click', async () => {
  const { screenshotReport } = await import('./screenshot.js');
  screenshotReport();
});
document.getElementById('btn-create-own').addEventListener('click', () => {
  location.href = location.pathname;
});

// --- Init ---
initChallengeView();

// js/api.js
import { DEEPSEEK_API_KEY } from '../config.js';

const API_URL = 'https://api.deepseek.com/chat/completions';

async function callDeepSeek(messages, expectJson = true, maxTokens = 1000) {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${DEEPSEEK_API_KEY}`
    },
    body: JSON.stringify({
      model: 'deepseek-chat',
      messages,
      response_format: expectJson ? { type: 'json_object' } : undefined,
      temperature: 1.0,
      max_tokens: maxTokens
    })
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  const data = await res.json();
  const choice = data.choices?.[0];
  if (!choice?.message?.content) {
    throw new Error(`Empty API response. finish_reason: ${choice?.finish_reason}`);
  }
  const content = choice.message.content;
  try {
    return expectJson ? JSON.parse(content) : content;
  } catch (e) {
    throw new Error(`JSON parse failed. Raw: ${content.slice(0, 200)}`);
  }
}

export async function generateMonster(description) {
  const messages = [
    {
      role: 'system',
      content: `你是一个荒诞游戏怪兽生成器。根据玩家的描述，生成一个搞笑的游戏怪兽。
必须返回 JSON，格式如下，属性总和必须恰好等于200：
{
  "name": "怪兽名字（2-6字，有创意）",
  "emoji": "一个最合适的emoji",
  "stats": { "atk": 整数, "def": 整数, "spd": 整数, "weird": 整数, "lucky": 整数 },
  "skills": [
    { "name": "技能名（4-8字）", "effect": "效果描述（10-20字，可以很荒诞）" },
    { "name": "技能名", "effect": "效果描述" },
    { "name": "技能名", "effect": "效果描述" }
  ],
  "weakness": "弱点描述（10-20字）",
  "catchphrase": "开场白（10-20字，第一人称，体现性格）",
  "hp": 100
}
必须严格根据描述分配属性，比如描述中有"懒"则spd低，"强壮"则atk高，"幸运"则lucky高。总和=200。`
    },
    { role: 'user', content: description }
  ];
  return callDeepSeek(messages, true);
}

export async function generateBattleNarration(monsterA, monsterB, battleResult) {
  const roundSummary = battleResult.rounds.map(r =>
    `第${r.round}回合: ${monsterA.name}造成${r.damageA}伤害${r.critA ? '(暴击)' : ''}${r.weirdA ? '(奇异)' : ''}, ${monsterB.name}造成${r.damageB}伤害${r.critB ? '(暴击)' : ''}${r.weirdB ? '(奇异)' : ''}. HP: ${monsterA.emoji}${r.hpA} vs ${monsterB.emoji}${r.hpB}`
  ).join('\n');

  const messages = [
    {
      role: 'system',
      content: `你是一个荒诞游戏战斗解说员，风格幽默搞笑，善用网络梗。
根据战斗数据，为每个回合生成台词，以及最终的胜者宣言和败者遗言。
返回 JSON：
{
  "rounds": [
    {
      "action": "技能发动描述（15-25字，夸张荒诞）",
      "quote": "角色台词（10-20字，第一人称）",
      "commentary": "旁白（15-25字，像体育解说）"
    }
    // 5个回合
  ],
  "winnerDeclaration": "胜者宣言（15-25字）",
  "loserEpitaph": "败者遗言（10-20字，可以很惨）"
}`
    },
    {
      role: 'user',
      content: `${monsterA.name}(${monsterA.emoji}) vs ${monsterB.name}(${monsterB.emoji})\n${roundSummary}\n胜者: ${battleResult.winner.name}`
    }
  ];
  return callDeepSeek(messages, true, 1500);
}

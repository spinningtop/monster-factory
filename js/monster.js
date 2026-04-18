export function encodeMonster(monster) {
  const json = JSON.stringify(monster);
  return btoa(unescape(encodeURIComponent(json)));
}

export function decodeMonster(encoded) {
  try {
    const json = decodeURIComponent(escape(atob(encoded)));
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export function getShareUrl(monster) {
  const encoded = encodeMonster(monster);
  return `${location.origin}${location.pathname}?challenger=${encoded}`;
}

export function getChallengerFromUrl() {
  const raw = new URLSearchParams(location.search).get('challenger');
  if (!raw) return null;
  return decodeMonster(raw);
}

// Validate AI response has all required fields
export function validateMonster(data) {
  return (
    data &&
    typeof data.name === 'string' &&
    typeof data.emoji === 'string' &&
    typeof data.catchphrase === 'string' &&
    typeof data.weakness === 'string' &&
    data.stats &&
    ['atk', 'def', 'spd', 'weird', 'lucky'].every(k => typeof data.stats[k] === 'number') &&
    data.skills?.length === 3
  );
}

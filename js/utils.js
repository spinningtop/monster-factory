// Mulberry32 seeded PRNG — deterministic for same seed+index
export function seededRand(seed, index, min = 0, max = 1) {
  let s = (seed + index * 2654435761) >>> 0;
  s ^= s >>> 16; s = Math.imul(s, 0x45d9f3b) >>> 0;
  s ^= s >>> 16; s = Math.imul(s, 0x45d9f3b) >>> 0;
  s ^= s >>> 16; s = s >>> 0;
  const normalized = s / 0x100000000;
  if (min === 0 && max === 1) return normalized;
  return Math.floor(normalized * (max - min + 1)) + min;
}

// Simple string hash → integer (for battle seed)
export function hashStr(str) {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash) ^ str.charCodeAt(i);
    hash = hash >>> 0;
  }
  return hash;
}

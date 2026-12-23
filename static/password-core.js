export const HISTORY_LIMIT = 5;

export const CHAR_SETS = {
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  numbers: '0123456789',
  symbols: '!@#$%^&*(){}[]-_=+'
};

export function secureRandomInt(max, randomUint32 = defaultRandomUint32) {
  if (!Number.isInteger(max) || max <= 0) throw new RangeError('max must be a positive integer');
  const limit = Math.floor(4294967296 / max) * max;
  let value;
  do value = randomUint32() >>> 0;
  while (value >= limit);
  return value % max;
}

export function defaultRandomUint32() {
  const buffer = new Uint32Array(1);
  crypto.getRandomValues(buffer);
  return buffer[0];
}

export function generateSecurePassword(length, sets, randomUint32 = defaultRandomUint32) {
  if (!Number.isInteger(length) || length < 8 || length > 64) throw new RangeError('length must be between 8 and 64');
  if (!sets.length) throw new RangeError('at least one character set is required');
  const pool = [...new Set(sets.join(''))].join('');
  if (!pool) throw new RangeError('at least one character set is required');

  while (true) {
    let password = '';
    for (let i = 0; i < length; i++) password += pool[secureRandomInt(pool.length, randomUint32)];
    if (sets.every((set) => [...password].some((character) => set.includes(character)))) return password;
  }
}

export function entropyBits(length, setSizes) {
  if (!setSizes.length) return 0;
  const poolSize = setSizes.reduce((sum, size) => sum + size, 0);
  let validCount = 0;
  for (let mask = 0; mask < 2 ** setSizes.length; mask++) {
    let omittedSize = 0;
    let omittedCount = 0;
    for (let index = 0; index < setSizes.length; index++) {
      if (mask & (1 << index)) {
        omittedSize += setSizes[index];
        omittedCount++;
      }
    }
    validCount += (omittedCount % 2 ? -1 : 1) * (poolSize - omittedSize) ** length;
  }
  return validCount > 0 ? Math.log2(validCount) : 0;
}

export function addToHistory(history, password) {
  if (!password) return [...history].slice(0, HISTORY_LIMIT);
  return [password, ...history.filter((item) => item !== password)].slice(0, HISTORY_LIMIT);
}

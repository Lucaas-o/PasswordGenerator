import test from 'node:test';
import assert from 'node:assert/strict';
import {
  HISTORY_LIMIT,
  addToHistory,
  entropyBits,
  generateSecurePassword
} from './static/password-core.js';

function seededRandom(seed = 123456789) {
  let state = seed >>> 0;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return state >>> 0;
  };
}

test('entropy matches brute force for a small pool', () => {
  let count = 0;
  for (let i = 0; i < 3 ** 4; i++) {
    let value = i;
    const chars = [];
    for (let position = 0; position < 4; position++) {
      chars.push(['a', 'b', 'c'][value % 3]);
      value = Math.floor(value / 3);
    }
    if (chars.some((character) => character === 'a' || character === 'b') &&
        chars.includes('c')) count++;
  }
  assert.equal(count, 64);
  assert.equal(entropyBits(4, [2, 1]), 6);
});

test('entropy matches approved vectors', () => {
  const cases = [
    [8, [26, 26, 10, 18], 49.55],
    [16, [26, 26, 10, 18], 100.94],
    [64, [26, 26, 10, 18], 404.60],
    [16, [26], 75.21]
  ];
  for (const [length, sizes, expected] of cases) {
    assert.ok(Math.abs(entropyBits(length, sizes) - expected) < 0.02);
  }
});

test('generation guarantees every selected category across 10k executions', () => {
  const pools = ['abc', 'XYZ', '012', '!#'];
  for (let mask = 1; mask < 16; mask++) {
    const sets = pools.filter((_, index) => mask & (1 << index));
    const random = seededRandom(1000 + mask);
    for (let i = 0; i < 625; i++) {
      const password = generateSecurePassword(8, sets, random);
      assert.ok(sets.every((set) => [...password].some((character) => set.includes(character))));
    }
  }
});

test('post-fix uniformity passes deterministic chi-square', () => {
  const random = seededRandom(987654321);
  const pool = 'abAB';
  const counts = Object.fromEntries([...pool].map((character) => [character, 0]));
  for (let i = 0; i < 12000; i++) {
    const password = generateSecurePassword(8, ['ab', 'AB'], random);
    for (const character of password) counts[character]++;
  }
  const total = Object.values(counts).reduce((sum, value) => sum + value, 0);
  const expected = total / pool.length;
  const chiSquare = Object.values(counts).reduce((sum, value) => sum + (value - expected) ** 2 / expected, 0);
  assert.ok(chiSquare < 7.815, `chi-square ${chiSquare}`);
});

test('history limit and deduplication', () => {
  let history = [];
  for (let i = 0; i < 10; i++) history = addToHistory(history, `p${i}`);
  assert.equal(HISTORY_LIMIT, 5);
  assert.equal(history.length, 5);
  history = addToHistory(history, 'p9');
  assert.deepEqual(history, ['p9', 'p8', 'p7', 'p6', 'p5']);
});

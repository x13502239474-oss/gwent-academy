// Deterministic Mulberry32 PRNG for reproducible matches and tests

export function nextRandom(rngState: number): { value: number; nextState: number } {
  const nextState = (rngState + 0x6d2b79f5) | 0;
  let t = Math.imul(nextState ^ (nextState >>> 15), 1 | nextState);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  const value = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  return { value, nextState };
}

export function randomInt(
  rngState: number,
  maxExclusive: number
): { index: number; nextState: number } {
  if (maxExclusive <= 1) {
    return { index: 0, nextState: rngState };
  }
  const { value, nextState } = nextRandom(rngState);
  return { index: Math.floor(value * maxExclusive), nextState };
}

export function shuffleArray<T>(
  items: readonly T[],
  rngState: number
): { result: T[]; nextState: number } {
  const result = [...items];
  let state = rngState;
  for (let i = result.length - 1; i > 0; i--) {
    const step = randomInt(state, i + 1);
    state = step.nextState;
    const tmp = result[i];
    result[i] = result[step.index];
    result[step.index] = tmp;
  }
  return { result, nextState: state };
}

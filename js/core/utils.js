export const TICK_MS = 100;
export const SAVE_KEY = 'relicFoundrySave_v2';

export function formatNumber(n, mode = 'mixed') {
  if (!Number.isFinite(n)) return '∞';
  const abs = Math.abs(n);
  if (abs < 1000) return n.toFixed(abs < 100 ? 1 : 0);
  if (mode === 'scientific') return n.toExponential(2);
  if (mode === 'engineering') {
    const exp = Math.floor(Math.log10(abs) / 3) * 3;
    return `${(n / 10 ** exp).toFixed(2)}e${exp}`;
  }
  const suffixes = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'];
  const tier = Math.floor(Math.log10(abs) / 3);
  if (tier < suffixes.length) return `${(n / 10 ** (tier * 3)).toFixed(2)}${suffixes[tier]}`;
  return n.toExponential(2);
}

export function geometricSum(baseCost, growth, startOwned, qty, multiplier = 1) {
  let total = 0;
  for (let i = 0; i < qty; i += 1) total += baseCost * growth ** (startOwned + i) * multiplier;
  return Math.floor(total);
}

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

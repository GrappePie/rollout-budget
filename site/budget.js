'use strict';
(() => {
  const maxInt = 2147483647;
  const decimal = /^\d+$/;
  function quantity(value, name, surge) {
    const text = String(value).trim();
    const percent = text.endsWith('%');
    const amount = percent ? text.slice(0, -1) : text;
    if (!decimal.test(amount) || Number(amount) > maxInt || (percent && !surge && Number(amount) > 100))
      throw new Error(name + ': enter a nonnegative integer or whole percentage' + (surge ? '.' : ' (up to 100%).'));
    return { text, percent, amount: Number(amount) };
  }
  function calculate(replicas, surge, unavailable) {
    const rep = String(replicas).trim();
    if (!decimal.test(rep) || Number(rep) < 1 || Number(rep) > maxInt)
      throw new Error('Replicas: enter a whole number from 1 to 2,147,483,647.');
    const n = Number(rep);
    const s = quantity(surge, 'maxSurge', true);
    const u = quantity(unavailable, 'maxUnavailable', false);
    if (!s.amount && !u.amount) throw new Error('maxSurge and maxUnavailable cannot both be zero.');
    const product = (q) => BigInt(n) * BigInt(q.amount);
    const round = (q, offset) => q.percent ? (product(q) + offset) / 100n : BigInt(q.amount);
    const surgePods = round(s, 99n);
    const ceiling = BigInt(n) + surgePods;
    if (ceiling > BigInt(maxInt)) throw new Error("Pod request ceiling exceeds 2,147,483,647. Reduce replicas or maxSurge.");
    const extra = Number(surgePods);
    const roundedUnavailable = Number(round(u, 0n));
    const fallback = extra === 0 && roundedUnavailable === 0;
    const permitted = Math.min(n, fallback ? 1 : roundedUnavailable);
    return { n, extra, roundedUnavailable, permitted, fallback, ceiling: Number(ceiling), floor: n - permitted };
  }
  if (typeof module === 'object') module.exports = { calculate };
  else window.RolloutBudget = { calculate };
})();

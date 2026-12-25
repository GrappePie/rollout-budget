'use strict';
const byId = (id) => document.getElementById(id);
const format = new Intl.NumberFormat('en');
const val = (id) => byId(id).value.trim();
const set = (id, value) => { byId(id).textContent = value; };
// Partition at most 36 cells by quota, preserving nonempty categories.
function slotCounts(counts, cap = 36) {
  const total = counts.reduce((sum, count) => sum + count, 0);
  if (total <= cap) return counts;
  const active = counts.filter(Boolean).length;
  const remaining = cap - active;
  const quotas = counts.map((count, index) => {
    const share = remaining * count / total;
    return { index, count, cells: count ? 1 + Math.floor(share) : 0, remainder: share % 1 };
  });
  let left = cap - quotas.reduce((sum, part) => sum + part.cells, 0);
  const ranked = quotas.filter((part) => part.count).sort((a, b) => b.remainder - a.remainder || a.index - b.index);
  for (let i = 0; left > 0; i++, left--) ranked[i].cells++;
  return quotas.map((part) => part.cells);
}
function drawSlots(floor, permitted, extra, ceiling) {
  const labels = ['floor', 'unavailable', 'surge'];
  const counts = [floor, permitted, extra];
  const fragment = document.createDocumentFragment();
  slotCounts(counts).forEach((count, index) => {
    for (let i = 0; i < count; i++) {
      const slot = document.createElement('span');
      slot.className = 'slot ' + labels[index];
      fragment.append(slot);
    }
    set('legend-' + labels[index], format.format(counts[index]));
  });
  byId('slots').replaceChildren(fragment);
  set('scale', ceiling <= 36
    ? 'Each slot = 1 Pod. This diagram encodes budgets, not the order of rollout events.'
    : '36 slots show the approximate mix. Exact Pod counts are listed below.');
}

function render() {
  try {
    const result = RolloutBudget.calculate(val('replicas'), val('surge'), val('unavailable'));
    const {n, extra, roundedUnavailable, permitted, fallback, ceiling, floor} = result;
    byId('error').hidden = true;
    byId('results').hidden = false;
    drawSlots(floor, permitted, extra, ceiling);
    set('ceiling', format.format(ceiling));
    set('floor', format.format(floor));
    set('ceilingDetail', format.format(n) + ' desired + ' + format.format(extra) + ' surge (percent rounds up).');
    set('floorDetail', format.format(n) + ' desired − ' + format.format(permitted) + ' allowed unavailable (percent rounds down).');
    let takeaway = extra ? 'Reserve room for ' + format.format(extra) + ' extra replica(s). Terminating Pods may need additional headroom.' : 'No surge headroom is requested. The controller can remove old replicas within the availability allowance.';
    if (floor === 0) takeaway = 'This setting allows the target to fall to zero. If downtime is unacceptable, use maxUnavailable: 0 and a positive maxSurge, then verify readiness and capacity.';
    else if (n === 1 && extra) takeaway = 'With one replica, this setting asks Kubernetes to start the replacement before removing the old Pod. Allow capacity for both and verify the replacement becomes Available.';
    if (fallback) takeaway = 'Both effective values rounded to zero; the controller uses one unavailable replica to make progress. ' + takeaway;
    else if (roundedUnavailable > n) takeaway = 'The effective unavailable budget is capped at the desired replica count. ' + takeaway;
    set('takeaway', takeaway);
  } catch (error) {
    byId('results').hidden = true;
    set('error', error.message);
    byId('error').hidden = false;
  }
}
function preset(n, surge = '25%', unavailable = '25%') {
  byId('replicas').value = n;
  byId('surge').value = surge;
  byId('unavailable').value = unavailable;
  render();
}
byId('calculator').addEventListener('submit', (event) => { event.preventDefault(); render(); });
byId('single').addEventListener('click', () => preset(1));
byId('batch').addEventListener('click', () => preset(7));
byId('no-surge').addEventListener('click', () => preset(1, '0', '25%'));
render();

'use strict';
const byId = (id) => document.getElementById(id);
const format = new Intl.NumberFormat('en');
const val = (id) => byId(id).value.trim();
const set = (id, value) => { byId(id).textContent = value; };
function render() {
  try {
    const result = RolloutBudget.calculate(val('replicas'), val('surge'), val('unavailable'));
    const {n, extra, roundedUnavailable, permitted, fallback, ceiling, floor} = result;
    byId('error').hidden = true;
    byId('results').hidden = false;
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
function preset(n) {
  byId('replicas').value = n;
  byId('surge').value = '25%';
  byId('unavailable').value = '25%';
  render();
}
byId('calculator').addEventListener('submit', (event) => { event.preventDefault(); render(); });
byId('single').addEventListener('click', () => preset(1));
byId('batch').addEventListener('click', () => preset(7));
render();

const {test} = require('node:test');
const assert = require('node:assert/strict');
const {calculate} = require('../site/budget');
test('default single replica rolls surge up and unavailable down', () => {
  const r = calculate(1,'25%','25%');
  assert.deepEqual([r.extra,r.permitted,r.ceiling,r.floor], [1,0,2,1]);
});
test('7 replicas expose nontrivial percentage rounding', () => {
  const r = calculate(7,'25%','25%');
  assert.deepEqual([r.extra,r.permitted,r.ceiling,r.floor], [2,1,9,6]);
});
test('explicit zero surge and rounded-away availability triggers controller fallback', () => {
  const r = calculate(1,0,'25%');
  assert.deepEqual([r.fallback,r.permitted,r.ceiling,r.floor], [true,1,1,0]);
});
test('absolute unavailable caps at the desired replica count', () => {
  const r = calculate(3,2,6);
  assert.deepEqual([r.permitted,r.ceiling,r.floor], [3,5,0]);
});
test('reject invalid input and zero/zero; support trimmed input', () => {
  assert.equal(calculate(' 2 ', ' 1 ', '0%').ceiling, 3);
  for (const parameters of [[0,1,0],[1,'0%','0%'],[1,'33.3%',1],[2,1,'101%'],[2,'',1],[2,'-1',1],[2,'1e2',1]])
    assert.throws(() => calculate(...parameters));
});

test('oversized ceiling is rejected before numeric conversion', () => {
  const max = 2147483647;
  assert.throws(() => calculate(max, '2147483647%', '25%'), /ceiling exceeds/);
  assert.throws(() => calculate(max, '1', '0'), /ceiling exceeds/);
  assert.equal(calculate(max, '0', '1').ceiling, max);
});

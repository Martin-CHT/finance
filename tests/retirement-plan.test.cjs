const test = require('node:test');
const assert = require('node:assert/strict');
const { plan, simulate } = require('../Soubory/retirement-plan.js');
test('4 % z 6 mil. = 20 tis. měsíčně / 240 tis. ročně', () => {
  const x = plan(6000000, 20000, 4);
  assert.equal(x.monthly, 20000); assert.equal(x.annual, 240000); assert.equal(x.target, 6000000); assert.equal(x.gap, 0); assert.equal(x.progress, 1);
});
test('3 % a rozdíl proti cíli', () => {
  const x=plan(1000000, 25000, 3); assert.equal(x.target, 10000000); assert.equal(x.gap, 9000000); assert.equal(x.monthly,2500);
});
test('prázdný cíl a neplatné vstupy', () => {
  assert.equal(plan(0,0,4).progress,null); assert.equal(plan(100,20,0),null); assert.equal(plan(-1,20,4),null); assert.equal(plan(Infinity,20,4),null);
});
test('indexace počátečního výběru inflací, nikoli zůstatkem', () => {
  const x=simulate(1000000,4,2,0,2); assert.equal(x.rows[0].withdrawal,40000); assert.equal(x.rows[1].withdrawal,40800); assert.equal(x.ending,919200);
});
test('stres a nedostatek peněz', () => {
  const x=simulate(1000000,4,0,0,30); assert.equal(x.shortfallYear,26); assert.equal(x.ending,0);
  assert.ok(simulate(1000000,4,2,5,30,-30).ending < simulate(1000000,4,2,5,30).ending);
  assert.equal(simulate(1000000,4,2,5,0),null);
});

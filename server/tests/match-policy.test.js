const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateMatchScore, matchPhase } = require('../business/services/matchPolicy');

const lost = { category: 'Keys', type: 'LOST', title: 'abcdef', description: '' };
const found = { ...lost, type: 'FOUND' };

test('same-type reports and mismatched categories score zero', () => {
  assert.equal(calculateMatchScore(lost, lost), 0);
  assert.equal(calculateMatchScore(lost, { ...found, category: 'Bags' }), 0);
});

test('three shared bigrams out of five meet the inclusive text threshold', () => {
  assert.equal(matchPhase(lost, { ...found, title: 'abcdxy' }), 'NLP');
  assert.equal(matchPhase(lost, { ...found, title: 'abcxyz' }), null);
});

test('visual matches take precedence through distance ten, then fall back to text', () => {
  const source = { ...lost, imageHash: '0'.repeat(64) };
  const candidate = distance => ({ ...found, imageHash: '1'.repeat(distance).padEnd(64, '0') });
  assert.equal(matchPhase(source, candidate(10)), 'VISUAL');
  assert.equal(matchPhase(source, candidate(11)), 'NLP');
  assert.equal(matchPhase(source, { ...found, imageHash: '0' }), 'NLP');
});

test('brand and model bonuses ignore case, exclude unknowns and cap at one', () => {
  const first = { ...lost, brand: 'X', model: 'Y' };
  const second = { ...found, title: 'ghijkl', brand: 'x', model: 'y' };
  // Only the xy bigram overlaps, then two exact attributes add 0.30.
  assert.ok(Math.abs(calculateMatchScore(first, second) - (1 / 7 + 0.30)) < 1e-10);
  assert.equal(calculateMatchScore(first, { ...second, title: lost.title }), 1);
  const unknown = { brand: 'Could not identify', model: 'Could not identify' };
  assert.equal(calculateMatchScore({ ...lost, ...unknown }, { ...second, ...unknown }), 0);
});

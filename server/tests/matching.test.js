const test = require('node:test');
const assert = require('node:assert/strict');
const { createMatcher } = require('../business/services/matching.service');

test('smart tags skip enrichment, candidate queries and notifications', async (t) => {
  const dependency = t.mock.fn(() => []);
  const match = createMatcher({ enrich: dependency, findCandidates: dependency, notify: dependency });
  await match({ type: 'SMART_TAG' });
  assert.equal(dependency.mock.callCount(), 0);
});

for (const [type, oppositeType] of [['LOST', 'FOUND'], ['FOUND', 'LOST']]) {
  test(`${type} reports use enriched attributes and notify only matching candidates`, async () => {
    const report = { type, category: 'Electronics', title: 'abc', description: '' };
    const candidate = { ...report, type: oppositeType, title: 'xyz', brand: 'Samsung', model: 'S23' };
    const events = [];
    const match = createMatcher({
      async enrich(item) {
        events.push('enrich');
        item.brand = 'Samsung';
        item.model = 'S23';
      },
      async findCandidates(targetType, category) {
        events.push([targetType, category]);
        return [{ ...candidate, brand: 'Other', model: 'Q99' }, candidate];
      },
      async notify(item, target, phase) {
        events.push([item, target, phase]);
      },
    });

    await match(report);
    assert.deepEqual(events, ['enrich', [oppositeType, report.category], [report, candidate, 'NLP']]);
  });
}

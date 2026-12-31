const { findMatchCandidates } = require('../../data-access/repositories/item.repository');
const { enrichItem } = require('./matchEnrichment.service');
const { notifyMatch } = require('./matchNotification.service');
const { calculateMatchScore, matchPhase } = require('./matchPolicy');

function createMatcher({ enrich, findCandidates, notify }) {
  return async function runAutonomousMatching(savedItem) {
    if (savedItem.type === 'SMART_TAG') return;

    try {
      await enrich(savedItem);
      const oppositeType = savedItem.type === 'LOST' ? 'FOUND' : 'LOST';
      const candidates = await findCandidates(oppositeType, savedItem.category);
      for (const candidate of candidates) {
        const phase = matchPhase(savedItem, candidate);
        if (phase) await notify(savedItem, candidate, phase);
      }
    } catch (error) {
      console.error('Error during autonomous matching:', error);
    }
  };
}

const runAutonomousMatching = createMatcher({
  enrich: enrichItem,
  findCandidates: findMatchCandidates,
  notify: notifyMatch,
});

module.exports = { calculateMatchScore, createMatcher, runAutonomousMatching };

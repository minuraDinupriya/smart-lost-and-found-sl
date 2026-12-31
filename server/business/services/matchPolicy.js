const stringSimilarity = require('string-similarity');
const { calculateHammingDistance } = require('../../utils/imageHash');

const MAX_IMAGE_DISTANCE = 10;
const MIN_TEXT_SCORE = 0.60;
const EXACT_ATTRIBUTE_BONUS = 0.15;
const UNKNOWN_ATTRIBUTE = 'Could not identify';

function searchableText(item) {
  const attributes = [item.brand, item.model, item.color]
    .filter(value => value && value !== UNKNOWN_ATTRIBUTE)
    .join(' ');
  return `${item.title} ${item.description} ${attributes}`.toLowerCase();
}

function calculateMatchScore(left, right) {
  if (left.category !== right.category || left.type === right.type) return 0;

  let score = stringSimilarity.compareTwoStrings(searchableText(left), searchableText(right));
  for (const field of ['brand', 'model']) {
    const value = left[field];
    if (value && right[field] && value !== UNKNOWN_ATTRIBUTE &&
        value.toLowerCase() === right[field].toLowerCase()) {
      score = Math.min(1, score + EXACT_ATTRIBUTE_BONUS);
    }
  }
  return score;
}

// The repository supplies opposite-type reports in the same category.
function matchPhase(item, candidate) {
  const distance = calculateHammingDistance(item.imageHash, candidate.imageHash);
  if (distance !== null && distance <= MAX_IMAGE_DISTANCE) return 'VISUAL';
  return calculateMatchScore(item, candidate) >= MIN_TEXT_SCORE ? 'NLP' : null;
}

module.exports = { calculateMatchScore, matchPhase };

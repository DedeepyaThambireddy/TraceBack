import Item from '../models/Item.js';

const tokenize = (str = '') =>
  str
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2);

export const computePairScore = (itemA, itemB) => {
  let score = 0;

  if (itemA.category === itemB.category) {
    score += 35;
  }

  const locA = (itemA.location || '').toLowerCase();
  const locB = (itemB.location || '').toLowerCase();
  if (locA && locB) {
    if (locA.includes(locB) || locB.includes(locA)) {
      score += 25;
    } else {
      const locWordsA = new Set(tokenize(locA));
      const locOverlap = tokenize(locB).filter((w) => locWordsA.has(w)).length;
      if (locOverlap > 0) score += Math.min(locOverlap * 12, 22);
    }
  }

  if (itemA.color && itemB.color && itemA.color.toLowerCase().trim() === itemB.color.toLowerCase().trim()) {
    score += 15;
  }
  if (itemA.brand && itemB.brand && itemA.brand.toLowerCase().trim() === itemB.brand.toLowerCase().trim()) {
    score += 15;
  }

  const wordsA = new Set([
    ...tokenize(itemA.title),
    ...tokenize(itemA.description),
    ...tokenize(itemA.brand),
    ...tokenize(itemA.color)
  ]);
  const wordsB = new Set([
    ...tokenize(itemB.title),
    ...tokenize(itemB.description),
    ...tokenize(itemB.brand),
    ...tokenize(itemB.color)
  ]);

  let overlap = 0;
  wordsB.forEach((w) => {
    if (wordsA.has(w)) overlap += 1;
  });
  score += Math.min(overlap * 8, 25);

  return Math.min(score, 99);
};

export const findPotentialMatches = async (targetItem) => {
  const oppositeType = targetItem.type === 'lost' ? 'found' : 'lost';

  const candidates = await Item.find({
    type: oppositeType,
    status: { $in: ['open', 'claim_pending'] },
    _id: { $ne: targetItem._id }
  }).populate('reportedBy', 'name itemsReturnedCount');

  const scored = candidates
    .map((cand) => ({
      item: cand,
      matchScore: computePairScore(targetItem, cand)
    }))
    .filter((entry) => entry.matchScore >= 35)
    .sort((a, b) => b.matchScore - a.matchScore);

  return scored.slice(0, 5);
};

export const findBestGlobalMatch = async () => {
  const [lostItems, foundItems] = await Promise.all([
    Item.find({ type: 'lost', status: { $in: ['open', 'claim_pending'] } })
      .sort({ createdAt: -1 })
      .limit(20),
    Item.find({ type: 'found', status: { $in: ['open', 'claim_pending'] } })
      .sort({ createdAt: -1 })
      .limit(20)
  ]);

  let best = null;
  for (const lost of lostItems) {
    for (const found of foundItems) {
      const score = computePairScore(lost, found);
      if (score >= 35 && (!best || score > best.matchScore)) {
        best = { lostItem: lost, foundItem: found, matchScore: score };
      }
    }
  }
  return best;
};

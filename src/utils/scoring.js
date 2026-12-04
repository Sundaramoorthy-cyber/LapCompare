import { SPEC_KEYS } from '../data/profiles.js';

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export function formatINR(amount) {
  return `₹${Number(amount).toLocaleString('en-IN')}`;
}

export function formatStorage(gb) {
  return gb >= 1024 ? `${gb / 1024} TB` : `${gb} GB`;
}

/**
 * Normalize every laptop attribute onto a 0..10 scale where 10 is best.
 */
export function normalizeLaptopSpecs(laptop) {
  return {
    price: clamp(((200000 - laptop.price) / (200000 - 30000)) * 10, 0, 10),
    cpu: clamp(laptop.cpuScore, 0, 10),
    gpu: clamp(laptop.gpuScore, 0, 10),
    ram: clamp((laptop.ram / 32) * 10, 0, 10),
    storage: clamp((laptop.storage / 2048) * 10, 0, 10),
    battery: clamp((laptop.battery / 18) * 10, 0, 10),
    weight: clamp(((2.8 - laptop.weight) / (2.8 - 0.9)) * 10, 0, 10),
    rating: clamp(laptop.rating * 2, 0, 10),
  };
}

/**
 * Compute weighted 0..100 match score and value-for-money (points per ₹10,000).
 */
export function scoreLaptop(laptop, weights) {
  const normalized = normalizeLaptopSpecs(laptop);
  let weightedSum = 0;
  let totalWeight = 0;

  for (const key of SPEC_KEYS) {
    const w = Math.max(0, Number(weights[key] ?? 0));
    weightedSum += w * normalized[key];
    totalWeight += w;
  }

  const rawMatch = totalWeight > 0 ? (weightedSum / totalWeight) * 10 : 0;
  const matchScore = Math.round(rawMatch);
  const valueScore = Number((matchScore / (laptop.price / 10000)).toFixed(1));

  return {
    matchScore,
    valueScore,
    normalized,
  };
}

function describeSpecReason(key, laptop) {
  switch (key) {
    case 'price':
      return `strong budget value at ${formatINR(laptop.price)}`;
    case 'cpu':
      return `fast ${laptop.cpuName} processing`;
    case 'gpu':
      return `capable ${laptop.gpuName} graphics`;
    case 'ram':
      return `${laptop.ram} GB of memory`;
    case 'storage':
      return `${formatStorage(laptop.storage)} SSD storage`;
    case 'battery':
      return `long ${laptop.battery}-hour battery life`;
    case 'weight':
      return `easy-to-carry ${laptop.weight} kg weight`;
    case 'rating':
      return `high ${laptop.rating}/5 user rating`;
    default:
      return key;
  }
}

/**
 * Generate a plain-language one-sentence verdict naming the winner and top 2 reasons.
 */
export function buildVerdict(scoredLaptops, profileLabel) {
  if (!scoredLaptops || scoredLaptops.length === 0) {
    return null;
  }

  const winner = scoredLaptops[0];
  const normalized = winner.normalized;
  const weights = winner.weightsUsed;

  const contributions = SPEC_KEYS.map((key) => ({
    key,
    contribution: (weights[key] ?? 0) * normalized[key],
  })).sort((a, b) => b.contribution - a.contribution);

  const firstReason = describeSpecReason(contributions[0].key, winner);
  const secondReason = describeSpecReason(contributions[1].key, winner);

  return {
    winner,
    sentence: `${winner.name} is your best ${profileLabel} match (${winner.matchScore}/100) thanks to ${firstReason} and ${secondReason}.`,
  };
}

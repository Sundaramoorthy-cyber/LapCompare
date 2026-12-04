import { PROFILES } from '../data/profiles.js';
import { buildVerdict, formatINR, formatStorage, scoreLaptop } from './scoring.js';

export const STARTER_QUESTIONS = [
  'Best laptop under ₹60,000?',
  'Which has the longest battery life?',
  'Best laptop for coding?',
  'What is RAM and how much do I need?',
];

const PROFILE_KEYWORDS = [
  { id: 'gamer', terms: ['game', 'gaming', 'gamer', 'fps', 'rtx', 'graphics'] },
  { id: 'student', terms: ['student', 'college', 'school', 'study', 'class'] },
  { id: 'coder', terms: ['code', 'coding', 'coder', 'programming', 'developer', 'software'] },
  { id: 'business', terms: ['business', 'office', 'work', 'meeting', 'corporate'] },
  { id: 'creator', terms: ['creator', 'video', 'edit', 'editing', 'design', 'render', '3d'] },
  { id: 'traveller', terms: ['travel', 'traveller', 'flight', 'commute', 'portable'] },
];

function extractBudget(text) {
  const cleaned = text.replace(/,/g, '').toLowerCase();
  const kMatch = cleaned.match(/(\d+(?:\.\d+)?)\s*k\b/);
  if (kMatch) {
    return Math.round(Number(kMatch[1]) * 1000);
  }
  const lakhMatch = cleaned.match(/(\d+(?:\.\d+)?)\s*lakh/);
  if (lakhMatch) {
    return Math.round(Number(lakhMatch[1]) * 100000);
  }
  const numMatch = cleaned.match(/\b(\d{5,6})\b/);
  if (numMatch) {
    return Number(numMatch[1]);
  }
  return null;
}

function findMentionedLaptops(text, laptops) {
  const lower = text.toLowerCase();
  const matches = [];

  for (const laptop of laptops) {
    const tokens = laptop.name
      .toLowerCase()
      .split(/\s+/)
      .filter((t) => t.length >= 2 && t !== '14' && t !== '15' && t !== '16');

    let hits = 0;
    for (const token of tokens) {
      if (lower.includes(token)) hits += 1;
    }

    if (hits >= 2 || lower.includes(laptop.name.toLowerCase())) {
      matches.push(laptop);
    }
  }
  return matches;
}

function scoreWithProfile(laptops, weights) {
  return laptops
    .map((laptop) => {
      const { matchScore, valueScore, normalized } = scoreLaptop(laptop, weights);
      return {
        ...laptop,
        matchScore,
        valueScore,
        normalized,
        weightsUsed: weights,
      };
    })
    .sort((a, b) => b.matchScore - a.matchScore || a.price - b.price);
}

/**
 * Pure local rule-based assistant. Uses only laptops.js, profiles.js, and scoring.js.
 */
export function answerLaptopQuestion(question, laptops, activeProfile) {
  const text = (question || '').trim();
  const lower = text.toLowerCase();

  if (!text) {
    return {
      text: 'Ask me a question in plain English — for example, "Best laptop under ₹60,000?" or "Which laptop has the longest battery life?"',
      recommendedIds: [],
    };
  }

  // 1. Plain-English glossary / non-technical help
  if (/\bwhat is ram\b|\bhow much ram\b|\bmemory\b/.test(lower)) {
    return {
      text: 'RAM is your laptop’s short-term workspace — more RAM lets you keep more browser tabs and apps open smoothly. 8 GB is fine for light browsing and documents, while 16 GB is the sweet spot for students, coders, and multitasking.',
      recommendedIds: [],
    };
  }

  if (/\bwhat is ssd\b|\bhow much storage\b|\bstorage\b/.test(lower) && !/\bmost storage\b|\bbest storage\b/.test(lower)) {
    return {
      text: 'Storage (SSD) holds your files, apps, and photos. 512 GB is comfortable for most people, while 1 TB (1024 GB) is great if you store large videos or games.',
      recommendedIds: [],
    };
  }

  if (/\bwhat is gpu\b|\bgraphics\b/.test(lower) && !/\bbest\b|\btop\b|\bgaming\b/.test(lower)) {
    return {
      text: 'The GPU handles visuals, 3D graphics, and video rendering. Integrated graphics work great for everyday tasks and coding, while a dedicated NVIDIA RTX GPU is best for gaming and video editing.',
      recommendedIds: [],
    };
  }

  // 2. Compare two laptops mentioned by name
  const mentioned = findMentionedLaptops(text, laptops);
  if (mentioned.length >= 2) {
    const [a, b] = mentioned;
    const cheaper = a.price <= b.price ? a : b;
    const longerBattery = a.battery >= b.battery ? a : b;
    const faster = a.performanceRating >= b.performanceRating ? a : b;
    return {
      text: `Comparing ${a.name} (${formatINR(a.price)}) vs ${b.name} (${formatINR(b.price)}): ${cheaper.name} costs less, ${longerBattery.name} lasts longer on battery (${longerBattery.battery} hrs), and ${faster.name} has higher overall performance (${faster.performanceRating}/10).`,
      recommendedIds: [a.id, b.id],
    };
  }

  // 3. Specific laptop inquiry
  if (mentioned.length === 1) {
    const l = mentioned[0];
    return {
      text: `${l.name} (${formatINR(l.price)} approx.) features a ${l.cpuName}, ${l.gpuName}, ${l.ram} GB RAM, ${formatStorage(l.storage)} SSD, ${l.battery} hrs battery, and weighs ${l.weight} kg. Its overall performance rating is ${l.performanceRating}/10.`,
      recommendedIds: [l.id],
    };
  }

  // 4. Budget + optional profile query
  const budget = extractBudget(text);
  const matchedProfileEntry = PROFILE_KEYWORDS.find((entry) =>
    entry.terms.some((term) => lower.includes(term))
  );
  const targetProfile = matchedProfileEntry
    ? PROFILES.find((p) => p.id === matchedProfileEntry.id)
    : activeProfile;

  if (budget !== null) {
    const withinBudget = laptops.filter((l) => l.price <= budget);
    if (withinBudget.length === 0) {
      const cheapest = [...laptops].sort((a, b) => a.price - b.price)[0];
      return {
        text: `No laptops in our 36-laptop catalog are under ${formatINR(budget)}. The most affordable option is ${cheapest.name} at ${formatINR(cheapest.price)}.`,
        recommendedIds: [cheapest.id],
      };
    }
    const ranked = scoreWithProfile(withinBudget, targetProfile.weights);
    const verdict = buildVerdict(ranked, targetProfile.label);
    return {
      text: `Under ${formatINR(budget)}, ${verdict.sentence}`,
      recommendedIds: ranked.slice(0, 2).map((l) => l.id),
    };
  }

  // 5. Attribute superlatives
  if (/\bbattery\b|\blongest\b|\bcharge\b/.test(lower)) {
    const sorted = [...laptops].sort((a, b) => b.battery - a.battery);
    const top = sorted[0];
    const second = sorted[1];
    return {
      text: `For marathon battery life, ${top.name} leads at ${top.battery} hours (${formatINR(top.price)}), followed closely by ${second.name} at ${second.battery} hours.`,
      recommendedIds: [top.id, second.id],
    };
  }

  if (/\blight\b|\blightest\b|\bweight\b|\bthin\b|\bportable\b/.test(lower)) {
    const sorted = [...laptops].sort((a, b) => a.weight - b.weight);
    const top = sorted[0];
    const second = sorted[1];
    return {
      text: `The lightest laptop in our catalog is ${top.name} at just ${top.weight} kg (${formatINR(top.price)}), followed by ${second.name} at ${second.weight} kg.`,
      recommendedIds: [top.id, second.id],
    };
  }

  if (/\bcheap\b|\bcheapest\b|\baffordable\b|\bbudget\b|\blowest price\b/.test(lower)) {
    const sorted = [...laptops].sort((a, b) => a.price - b.price);
    const top = sorted[0];
    const second = sorted[1];
    return {
      text: `The most affordable option is ${top.name} at ${formatINR(top.price)}, or ${second.name} at ${formatINR(second.price)} if you want 16 GB RAM.`,
      recommendedIds: [top.id, second.id],
    };
  }

  if (/\bfast\b|\bfastest\b|\bpowerful\b|\bperformance\b|\bstrongest\b/.test(lower)) {
    const sorted = [...laptops].sort((a, b) => b.performanceRating - a.performanceRating);
    const top = sorted[0];
    const second = sorted[1];
    return {
      text: `For raw speed and performance, ${top.name} ranks #1 (${top.performanceRating}/10, ${formatINR(top.price)}), followed by ${second.name} (${second.performanceRating}/10).`,
      recommendedIds: [top.id, second.id],
    };
  }

  if (/\boled\b|\bdisplay\b|\bscreen\b/.test(lower)) {
    const oled = laptops.filter((l) => l.display.toLowerCase().includes('oled'));
    return {
      text: `If screen quality matters most, check out ${oled.map((l) => `${l.name} (${l.display})`).join(' and ')}.`,
      recommendedIds: oled.map((l) => l.id),
    };
  }

  // 6. Profile-based recommendation
  if (matchedProfileEntry) {
    const ranked = scoreWithProfile(laptops, targetProfile.weights);
    const verdict = buildVerdict(ranked, targetProfile.label);
    return {
      text: verdict.sentence,
      recommendedIds: ranked.slice(0, 2).map((l) => l.id),
    };
  }

  // 7. Helpful fallback
  return {
    text: 'I answer using our 36-laptop catalog and built-in scoring rules. Try asking about a budget (like "under ₹70,000"), a use case ("best for coding" or "gaming"), battery life, weight, or a specific model name.',
    recommendedIds: [],
  };
}

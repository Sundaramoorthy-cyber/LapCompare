const STOP_WORDS = new Set([
  'www',
  'http',
  'https',
  'amazon',
  'flipkart',
  'in',
  'com',
  'dp',
  'gp',
  'product',
  'p',
  'itm',
  'ref',
  'dl',
  'laptop',
  'gaming',
  'gb',
  'tb',
  'ssd',
  'ram',
  'with',
  'and',
  'for',
]);

function normalizeText(text) {
  return decodeURIComponent(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function tokenize(text) {
  return normalizeText(text)
    .split(/\s+/)
    .filter((token) => token.length >= 2 && !STOP_WORDS.has(token));
}

function isAmazonOrFlipkartUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    const host = parsed.hostname.toLowerCase();
    return (
      host.includes('amazon.') ||
      host.includes('amzn.') ||
      host.includes('flipkart.com')
    );
  } catch {
    return false;
  }
}

/**
 * Pure text-only URL matcher. Never fetches, opens, or scrapes any URL.
 * Matches URL text against each laptop's name, brand, cpuName, gpuName, and matchTerms.
 */
export function matchLaptopFromLink(rawInput, laptops) {
  const trimmed = (rawInput || '').trim();
  if (!trimmed) {
    return {
      status: 'empty',
      laptop: null,
      message: 'Paste an Amazon or Flipkart laptop product link to look up its specs.',
    };
  }

  if (!isAmazonOrFlipkartUrl(trimmed)) {
    return {
      status: 'invalid_domain',
      laptop: null,
      message:
        'Please paste a valid Amazon (amazon.in / amzn.in) or Flipkart (flipkart.com) product URL.',
    };
  }

  const normalizedUrl = normalizeText(trimmed);
  const urlTokens = new Set(tokenize(trimmed));
  if (urlTokens.size === 0) {
    return {
      status: 'no_match',
      laptop: null,
      message:
        'Could not read a product name from that link. Try pasting the full product URL that includes the laptop name.',
    };
  }

  let bestLaptop = null;
  let bestScore = 0;

  for (const laptop of laptops) {
    const nameTokens = tokenize(laptop.name);
    let nameHits = 0;
    for (const token of nameTokens) {
      if (urlTokens.has(token)) {
        nameHits += 1;
      }
    }

    const brandHit = urlTokens.has(laptop.brand.toLowerCase()) ? 1 : 0;

    let termBonus = 0;
    for (const term of laptop.matchTerms || []) {
      const normTerm = normalizeText(term);
      if (normTerm && normalizedUrl.includes(normTerm)) {
        termBonus += normTerm.includes(' ') ? 3.5 : 2.0;
      }
    }

    let specBonus = 0;
    for (const token of tokenize(`${laptop.cpuName} ${laptop.gpuName}`)) {
      if (urlTokens.has(token)) specBonus += 0.75;
    }

    const coverage = nameTokens.length > 0 ? nameHits / nameTokens.length : 0;
    const totalScore = nameHits * 2 + brandHit + coverage * 2 + termBonus + specBonus;

    // Require either strong name coverage or a brand/term match with at least 2 name/term hits
    const qualified =
      (nameHits >= 2 && coverage >= 0.45) ||
      (brandHit === 1 && termBonus >= 2 && nameHits >= 1);

    if (qualified && totalScore > bestScore) {
      bestScore = totalScore;
      bestLaptop = laptop;
    }
  }

  if (!bestLaptop) {
    return {
      status: 'no_match',
      laptop: null,
      message:
        'That link does not match any of the 36 laptops in our catalog. Try a link for models like MacBook Air M2, ASUS TUF A15, HP Victus 15, Lenovo LOQ 15, or Dell XPS 13.',
    };
  }

  return {
    status: 'matched',
    laptop: bestLaptop,
    message: `Matched "${bestLaptop.name}" from the link text (no external page was fetched).`,
  };
}

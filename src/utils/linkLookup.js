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
]);

function tokenize(text) {
  return decodeURIComponent(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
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
    let hits = 0;
    for (const token of nameTokens) {
      if (urlTokens.has(token)) {
        hits += 1;
      }
    }
    const coverage = nameTokens.length > 0 ? hits / nameTokens.length : 0;
    const score = hits * 2 + coverage;

    if (hits >= 2 && coverage >= 0.45 && score > bestScore) {
      bestScore = score;
      bestLaptop = laptop;
    }
  }

  if (!bestLaptop) {
    return {
      status: 'no_match',
      laptop: null,
      message:
        'That link does not match any of the 12 laptops in our catalog. Try a link for models like Apple MacBook Air M2, ASUS Zenbook 14 OLED, HP Pavilion Aero 13, or Lenovo LOQ 15.',
    };
  }

  return {
    status: 'matched',
    laptop: bestLaptop,
    message: `Matched "${bestLaptop.name}" from the link text (no external page was fetched).`,
  };
}

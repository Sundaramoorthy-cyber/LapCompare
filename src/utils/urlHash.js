/**
 * Encode profile and compared laptop IDs into the URL hash (#p=gamer&c=id1,id2)
 */
export function encodeShareHash(profileId, compareIds) {
  const params = new URLSearchParams();
  if (profileId) params.set('p', profileId);
  if (compareIds && compareIds.length > 0) {
    params.set('c', compareIds.slice(0, 3).join(','));
  }
  return `#${params.toString()}`;
}

export function decodeShareHash(hashString, validLaptopIds, validProfileIds) {
  const clean = (hashString || '').replace(/^#/, '');
  if (!clean) return { profileId: null, compareIds: [] };

  const params = new URLSearchParams(clean);
  const rawProfile = params.get('p');
  const rawCompare = params.get('c');

  const profileId =
    rawProfile && validProfileIds.includes(rawProfile) ? rawProfile : null;

  const compareIds = rawCompare
    ? rawCompare
        .split(',')
        .map((id) => id.trim())
        .filter((id, idx, arr) => id && validLaptopIds.includes(id) && arr.indexOf(id) === idx)
        .slice(0, 3)
    : [];

  return { profileId, compareIds };
}

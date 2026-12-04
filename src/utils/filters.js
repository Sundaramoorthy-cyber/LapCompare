export const INITIAL_FILTERS = {
  maxBudget: 200000,
  brand: 'all',
  minRam: 0,
  minStorage: 0,
  maxWeight: 3.0,
  search: '',
  sortBy: 'match',
};

export function filterAndSortLaptops(scoredLaptops, filters) {
  const query = filters.search.trim().toLowerCase();

  const filtered = scoredLaptops.filter((laptop) => {
    if (laptop.price > filters.maxBudget) return false;
    if (filters.brand !== 'all' && laptop.brand !== filters.brand) return false;
    if (laptop.ram < filters.minRam) return false;
    if (laptop.storage < filters.minStorage) return false;
    if (laptop.weight > filters.maxWeight) return false;

    if (query) {
      const haystack = `${laptop.name} ${laptop.brand} ${laptop.cpuName} ${laptop.gpuName} ${laptop.display}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    switch (filters.sortBy) {
      case 'price-asc':
        return a.price - b.price;
      case 'battery-desc':
        return b.battery - a.battery;
      case 'performance-desc':
        return b.performanceRating - a.performanceRating;
      case 'match':
      default:
        return b.matchScore - a.matchScore || a.price - b.price;
    }
  });

  return sorted;
}

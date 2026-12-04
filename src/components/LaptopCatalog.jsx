import { LaptopCard } from './LaptopCard.jsx';

export function LaptopCatalog({
  laptops,
  compareIds,
  wishlistIds,
  onToggleCompare,
  onToggleWishlist,
  onResetFilters,
}) {
  const compareFull = compareIds.length >= 3;

  if (laptops.length === 0) {
    return (
      <div className="empty-state" role="status">
        <h3>No laptops match these filters</h3>
        <p>
          Try raising your budget limit, clearing the search box, or resetting your RAM and weight filters.
        </p>
        <button type="button" className="btn btn-primary" onClick={onResetFilters}>
          Reset all filters
        </button>
      </div>
    );
  }

  return (
    <div className="catalog-grid">
      {laptops.map((laptop) => (
        <LaptopCard
          key={laptop.id}
          laptop={laptop}
          isCompared={compareIds.includes(laptop.id)}
          compareFull={compareFull}
          isWishlisted={wishlistIds.includes(laptop.id)}
          onToggleCompare={onToggleCompare}
          onToggleWishlist={onToggleWishlist}
        />
      ))}
    </div>
  );
}

import { useState } from 'react';
import { formatINR } from '../utils/scoring.js';

export function FilterBar({
  filters,
  brands,
  onChangeFilter,
  onResetFilters,
  resultCount,
  totalCount,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const filterControls = (
    <div className="filter-controls">
      <div className="filter-group">
        <div className="filter-label-row">
          <label htmlFor="filter-budget">Max Budget</label>
          <span className="tabular-nums filter-value">{formatINR(filters.maxBudget)}</span>
        </div>
        <input
          id="filter-budget"
          type="range"
          min="30000"
          max="200000"
          step="5000"
          value={filters.maxBudget}
          onChange={(e) => onChangeFilter('maxBudget', Number(e.target.value))}
        />
        <div className="range-bounds tabular-nums">
          <span>₹30,000</span>
          <span>₹2,00,000</span>
        </div>
      </div>

      <div className="filter-group">
        <label htmlFor="filter-search">Search laptops or specs</label>
        <input
          id="filter-search"
          type="search"
          className="input-control"
          placeholder="e.g. OLED, RTX 4060, M2..."
          value={filters.search}
          onChange={(e) => onChangeFilter('search', e.target.value)}
        />
      </div>

      <div className="filter-group">
        <label htmlFor="filter-sort">Sort by</label>
        <select
          id="filter-sort"
          className="input-control"
          value={filters.sortBy}
          onChange={(e) => onChangeFilter('sortBy', e.target.value)}
        >
          <option value="match">Best match</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="battery-desc">Battery: Longest first</option>
          <option value="performance-desc">Performance: Highest first</option>
        </select>
      </div>

      <div className="filter-group">
        <label htmlFor="filter-brand">Brand</label>
        <select
          id="filter-brand"
          className="input-control"
          value={filters.brand}
          onChange={(e) => onChangeFilter('brand', e.target.value)}
        >
          <option value="all">All brands</option>
          {brands.map((brand) => (
            <option key={brand} value={brand}>
              {brand}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-group">
        <label htmlFor="filter-ram">Minimum RAM</label>
        <select
          id="filter-ram"
          className="input-control"
          value={filters.minRam}
          onChange={(e) => onChangeFilter('minRam', Number(e.target.value))}
        >
          <option value={0}>Any RAM</option>
          <option value={8}>8 GB+</option>
          <option value={16}>16 GB+</option>
          <option value={18}>18 GB+</option>
          <option value={32}>32 GB</option>
        </select>
      </div>

      <div className="filter-group">
        <label htmlFor="filter-storage">Minimum Storage</label>
        <select
          id="filter-storage"
          className="input-control"
          value={filters.minStorage}
          onChange={(e) => onChangeFilter('minStorage', Number(e.target.value))}
        >
          <option value={0}>Any storage</option>
          <option value={256}>256 GB+</option>
          <option value={512}>512 GB+</option>
          <option value={1024}>1 TB+</option>
        </select>
      </div>

      <div className="filter-group">
        <div className="filter-label-row">
          <label htmlFor="filter-weight">Max Weight</label>
          <span className="tabular-nums filter-value">{filters.maxWeight.toFixed(1)} kg</span>
        </div>
        <input
          id="filter-weight"
          type="range"
          min="1.0"
          max="3.0"
          step="0.1"
          value={filters.maxWeight}
          onChange={(e) => onChangeFilter('maxWeight', Number(e.target.value))}
        />
        <div className="range-bounds tabular-nums">
          <span>1.0 kg</span>
          <span>3.0 kg</span>
        </div>
      </div>

      <button type="button" className="btn btn-secondary btn-full" onClick={onResetFilters}>
        Reset all filters
      </button>
    </div>
  );

  return (
    <aside className="filter-sidebar" aria-label="Filters and sorting">
      {/* Mobile trigger bar */}
      <div className="mobile-filter-bar">
        <div className="mobile-budget-quick">
          <label htmlFor="mobile-budget-slider">
            Budget: <strong className="tabular-nums">{formatINR(filters.maxBudget)}</strong>
          </label>
          <input
            id="mobile-budget-slider"
            type="range"
            min="30000"
            max="200000"
            step="5000"
            value={filters.maxBudget}
            onChange={(e) => onChangeFilter('maxBudget', Number(e.target.value))}
          />
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => setMobileOpen(true)}
          aria-expanded={mobileOpen}
        >
          Filters ({resultCount}/{totalCount})
        </button>
      </div>

      {/* Desktop panel */}
      <div className="desktop-filter-panel">
        <div className="panel-heading-row">
          <h2>Filters</h2>
          <span className="tabular-nums count-pill">
            {resultCount} of {totalCount}
          </span>
        </div>
        {filterControls}
      </div>

      {/* Mobile bottom sheet */}
      {mobileOpen && (
        <div
          className="bottom-sheet-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileOpen(false);
          }}
        >
          <div
            className="bottom-sheet"
            role="dialog"
            aria-modal="true"
            aria-label="Filter and sort laptops"
          >
            <div className="bottom-sheet-header">
              <h2>Filters &amp; Sort</h2>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setMobileOpen(false)}
              >
                Done ({resultCount})
              </button>
            </div>
            <div className="bottom-sheet-body">{filterControls}</div>
          </div>
        </div>
      )}
    </aside>
  );
}

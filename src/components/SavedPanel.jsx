import { formatINR } from '../utils/scoring.js';

export function SavedPanel({
  isOpen,
  onClose,
  wishlistLaptops,
  recentEntries,
  allLaptops,
  onToggleWishlist,
  onAddCompare,
  onLoadRecent,
}) {
  if (!isOpen) return null;

  return (
    <div
      className="bottom-sheet-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="saved-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Saved wishlist and recently compared laptops"
      >
        <div className="saved-drawer-header">
          <h2>Saved &amp; Recent</h2>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>

        <div className="saved-drawer-body">
          <section className="saved-block">
            <h3>Wishlist ({wishlistLaptops.length})</h3>
            {wishlistLaptops.length === 0 ? (
              <p className="saved-empty">
                Tap the heart icon on any laptop card to save it here for later.
              </p>
            ) : (
              <ul className="saved-list">
                {wishlistLaptops.map((laptop) => (
                  <li key={laptop.id} className="saved-item">
                    <div>
                      <strong>{laptop.name}</strong>
                      <span className="saved-meta tabular-nums">{formatINR(laptop.price)}</span>
                    </div>
                    <div className="saved-item-actions">
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => onAddCompare(laptop.id)}
                      >
                        Compare
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => onToggleWishlist(laptop.id)}
                      >
                        Remove
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="saved-block">
            <h3>Recently Compared</h3>
            {recentEntries.length === 0 ? (
              <p className="saved-empty">
                Your recent side-by-side comparisons will appear here automatically.
              </p>
            ) : (
              <ul className="saved-list">
                {recentEntries.map((entry) => {
                  const names = entry.ids
                    .map((id) => allLaptops.find((l) => l.id === id)?.name)
                    .filter(Boolean);
                  if (names.length < 2) return null;
                  return (
                    <li key={entry.timestamp} className="saved-item">
                      <div>
                        <strong>{names.join(' vs ')}</strong>
                        <span className="saved-meta">{entry.profileLabel}</span>
                      </div>
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => {
                          onLoadRecent(entry.ids);
                          onClose();
                        }}
                      >
                        Open
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

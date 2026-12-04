import { formatINR, formatStorage } from '../utils/scoring.js';
import { PerformanceMeter } from './PerformanceMeter.jsx';

export function LaptopCard({
  laptop,
  isCompared,
  compareFull,
  isWishlisted,
  onToggleCompare,
  onToggleWishlist,
}) {
  return (
    <article className={`laptop-card ${isCompared ? 'is-compared' : ''}`}>
      <div className="card-top">
        <div className="card-illustration" aria-hidden="true">
          <svg viewBox="0 0 120 72" width="88" height="52" fill="none">
            <rect
              x="16"
              y="8"
              width="88"
              height="50"
              rx="4"
              stroke="currentColor"
              strokeWidth="2.5"
              fill="var(--bg-elevated)"
            />
            <rect
              x="22"
              y="14"
              width="76"
              height="38"
              rx="2"
              fill="var(--accent-soft)"
            />
            <path
              d="M6 60h108l-6 6H12l-6-6z"
              fill="var(--border-strong)"
            />
          </svg>
        </div>

        <div className="card-scores">
          <span className="match-pill tabular-nums">{laptop.matchScore}% match</span>
          <button
            type="button"
            className={`icon-btn ${isWishlisted ? 'is-wishlisted' : ''}`}
            aria-pressed={isWishlisted}
            aria-label={isWishlisted ? `Remove ${laptop.name} from wishlist` : `Save ${laptop.name} to wishlist`}
            onClick={() => onToggleWishlist(laptop.id)}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill={isWishlisted ? 'currentColor' : 'none'}
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
          </button>
        </div>
      </div>

      <div className="card-header">
        <span className="card-brand">{laptop.brand}</span>
        <h3 className="card-title">{laptop.name}</h3>
        <p className="card-price tabular-nums">{formatINR(laptop.price)}</p>
      </div>

      <PerformanceMeter rating={laptop.performanceRating} />

      <dl className="spec-list">
        <div className="spec-row">
          <dt>CPU</dt>
          <dd>{laptop.cpuName}</dd>
        </div>
        <div className="spec-row">
          <dt>GPU</dt>
          <dd>{laptop.gpuName}</dd>
        </div>
        <div className="spec-row">
          <dt>Memory</dt>
          <dd className="tabular-nums">
            {laptop.ram} GB / {formatStorage(laptop.storage)}
          </dd>
        </div>
        <div className="spec-row">
          <dt>Battery &amp; Weight</dt>
          <dd className="tabular-nums">
            {laptop.battery} hrs · {laptop.weight} kg
          </dd>
        </div>
        <div className="spec-row">
          <dt>Display</dt>
          <dd>{laptop.display}</dd>
        </div>
      </dl>

      <div className="card-actions">
        <button
          type="button"
          className={`btn btn-full ${isCompared ? 'btn-primary' : 'btn-secondary'}`}
          aria-pressed={isCompared}
          disabled={!isCompared && compareFull}
          onClick={() => onToggleCompare(laptop.id)}
        >
          {isCompared
            ? 'Added to compare'
            : compareFull
            ? 'Compare tray full (3 max)'
            : 'Add to compare'}
        </button>
      </div>
    </article>
  );
}

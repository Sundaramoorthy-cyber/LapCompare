import { formatINR } from '../utils/scoring.js';

export function VerdictCard({ verdict, onCompareWinner, isWinnerInCompare }) {
  return (
    <section className="verdict-card" aria-live="polite" aria-atomic="true">
      {verdict ? (
        <div className="verdict-inner">
          <div className="verdict-copy">
            <div className="verdict-badge">Top recommendation</div>
            <h2 className="verdict-title">{verdict.winner.name}</h2>
            <p className="verdict-sentence">{verdict.sentence}</p>
          </div>
          <div className="verdict-meta">
            <div className="verdict-score-box">
              <span className="verdict-score tabular-nums">{verdict.winner.matchScore}</span>
              <span className="verdict-score-label">Match / 100</span>
            </div>
            <div className="verdict-price tabular-nums">{formatINR(verdict.winner.price)}</div>
            <button
              type="button"
              className={`btn ${isWinnerInCompare ? 'btn-secondary' : 'btn-primary'}`}
              onClick={() => onCompareWinner(verdict.winner.id)}
            >
              {isWinnerInCompare ? 'In compare tray' : 'Add winner to compare'}
            </button>
          </div>
        </div>
      ) : (
        <div className="verdict-empty">
          <h2>No laptop matches your current filters</h2>
          <p>Raise your budget slider or reset your filters below to see the top recommendation.</p>
        </div>
      )}
    </section>
  );
}

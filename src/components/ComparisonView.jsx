import { formatINR, formatStorage } from '../utils/scoring.js';
import { LaptopImage } from './LaptopImage.jsx';
import { RadarChart } from './RadarChart.jsx';

const COMPARISON_ROWS = [
  {
    key: 'matchScore',
    label: 'Profile Match',
    getValue: (l) => l.matchScore,
    format: (l) => `${l.matchScore}/100`,
    better: 'high',
    max: 100,
  },
  {
    key: 'valueScore',
    label: 'Value for Money',
    getValue: (l) => l.valueScore,
    format: (l) => `${l.valueScore} pts / ₹10k`,
    better: 'high',
    max: 30,
  },
  {
    key: 'price',
    label: 'Approx. Price',
    getValue: (l) => l.price,
    format: (l) => formatINR(l.price),
    better: 'low',
    max: 200000,
  },
  {
    key: 'cpuScore',
    label: 'Processor (CPU)',
    getValue: (l) => l.cpuScore,
    format: (l) => `${l.cpuName} (${l.cpuScore}/10)`,
    better: 'high',
    max: 10,
  },
  {
    key: 'gpuScore',
    label: 'Graphics (GPU)',
    getValue: (l) => l.gpuScore,
    format: (l) => `${l.gpuName} (${l.gpuScore}/10)`,
    better: 'high',
    max: 10,
  },
  {
    key: 'ram',
    label: 'Memory (RAM)',
    getValue: (l) => l.ram,
    format: (l) => `${l.ram} GB`,
    better: 'high',
    max: 32,
  },
  {
    key: 'storage',
    label: 'Storage (SSD)',
    getValue: (l) => l.storage,
    format: (l) => formatStorage(l.storage),
    better: 'high',
    max: 2048,
  },
  {
    key: 'battery',
    label: 'Battery Life',
    getValue: (l) => l.battery,
    format: (l) => `${l.battery} hrs`,
    better: 'high',
    max: 18,
  },
  {
    key: 'weight',
    label: 'Weight',
    getValue: (l) => l.weight,
    format: (l) => `${l.weight} kg`,
    better: 'low',
    max: 2.8,
  },
  {
    key: 'performanceRating',
    label: 'Overall Performance',
    getValue: (l) => l.performanceRating,
    format: (l) => `${l.performanceRating}/10`,
    better: 'high',
    max: 10,
  },
  {
    key: 'rating',
    label: 'User Rating',
    getValue: (l) => l.rating,
    format: (l) => `${l.rating} / 5`,
    better: 'high',
    max: 5,
  },
  {
    key: 'display',
    label: 'Display',
    getValue: null,
    format: (l) => l.display,
    better: null,
  },
];

function getRowExtremes(row, laptops) {
  if (!row.getValue || !row.better || laptops.length < 2) {
    return { bestVal: null, weakerVal: null };
  }
  const values = laptops.map((l) => row.getValue(l));
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);

  if (minVal === maxVal) {
    return { bestVal: null, weakerVal: null };
  }

  return row.better === 'high'
    ? { bestVal: maxVal, weakerVal: minVal }
    : { bestVal: minVal, weakerVal: maxVal };
}

export function ComparisonView({ laptops, onRemove, onClose }) {
  if (laptops.length < 2) {
    return (
      <section className="comparison-section empty-state" aria-labelledby="compare-empty-heading">
        <h2 id="compare-empty-heading">Select at least 2 laptops to compare</h2>
        <p>
          Click "Add to compare" on any laptop card or use Quick Head-to-Head above to see side-by-side scores, relative bars, and the radar chart.
        </p>
      </section>
    );
  }

  return (
    <section id="comparison-section" className="comparison-section" aria-labelledby="comparison-heading">
      <div className="comparison-header">
        <div>
          <h2 id="comparison-heading">Side-by-Side Comparison</h2>
          <p className="comparison-sub">
            Green marks the strongest value in each row; coral marks the weaker value.
          </p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={onClose}>
          Hide comparison
        </button>
      </div>

      <div className="comparison-layout">
        <div className="table-scroll" role="region" aria-label="Comparison table">
          <table className="compare-table">
            <thead>
              <tr>
                <th scope="col" className="sticky-col">Specification</th>
                {laptops.map((laptop) => (
                  <th key={laptop.id} scope="col">
                    <div className="col-head">
                      <LaptopImage laptop={laptop} compact />
                      <span>{laptop.name}</span>
                      <button
                        type="button"
                        className="col-remove-btn"
                        aria-label={`Remove ${laptop.name} from comparison`}
                        onClick={() => onRemove(laptop.id)}
                      >
                        Remove
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COMPARISON_ROWS.map((row) => {
                const { bestVal, weakerVal } = getRowExtremes(row, laptops);
                return (
                  <tr key={row.key}>
                    <th scope="row" className="sticky-col">
                      {row.label}
                    </th>
                    {laptops.map((laptop) => {
                      const val = row.getValue ? row.getValue(laptop) : null;
                      const isBest = bestVal !== null && val === bestVal;
                      const isWeaker = weakerVal !== null && val === weakerVal;
                      const cellClass = isBest
                        ? 'cell-best'
                        : isWeaker
                        ? 'cell-weaker'
                        : '';

                      let barPct = 0;
                      if (val !== null && row.max) {
                        barPct =
                          row.better === 'low'
                            ? Math.max(12, Math.min(100, ((row.max - val) / row.max) * 100 + 20))
                            : Math.max(8, Math.min(100, (val / row.max) * 100));
                      }

                      return (
                        <td key={laptop.id} className={cellClass}>
                          <div className="cell-value tabular-nums">{row.format(laptop)}</div>
                          {row.max && (
                            <div className="rel-bar-track" aria-hidden="true">
                              <div
                                className="rel-bar-fill"
                                style={{ width: `${barPct.toFixed(0)}%` }}
                              />
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="radar-panel">
          <h3>Spec Balance</h3>
          <RadarChart laptops={laptops} />
        </div>
      </div>
    </section>
  );
}

const AXES = [
  { key: 'cpu', label: 'CPU' },
  { key: 'gpu', label: 'GPU' },
  { key: 'ram', label: 'RAM' },
  { key: 'battery', label: 'Battery' },
  { key: 'weight', label: 'Portability' },
  { key: 'price', label: 'Budget Value' },
];

const SERIES_COLORS = ['#0369a1', '#16a34a', '#d97706'];

function polarToCartesian(cx, cy, radius, angleRad) {
  return {
    x: cx + radius * Math.cos(angleRad),
    y: cy + radius * Math.sin(angleRad),
  };
}

export function RadarChart({ laptops }) {
  const size = 300;
  const cx = size / 2;
  const cy = size / 2;
  const maxRadius = 96;
  const levels = [2.5, 5, 7.5, 10];
  const angleStep = (Math.PI * 2) / AXES.length;

  return (
    <div className="radar-wrapper">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="radar-svg"
        role="img"
        aria-label={`Spec radar chart comparing ${laptops.map((l) => l.name).join(', ')}`}
      >
        <title>Spec Radar Chart</title>

        {/* Concentric grid polygons */}
        {levels.map((level) => {
          const r = (level / 10) * maxRadius;
          const points = AXES.map((_, idx) => {
            const angle = -Math.PI / 2 + idx * angleStep;
            const pt = polarToCartesian(cx, cy, r, angle);
            return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
          }).join(' ');
          return (
            <polygon
              key={level}
              points={points}
              fill="none"
              stroke="var(--border)"
              strokeWidth="1"
            />
          );
        })}

        {/* Axis spokes & labels */}
        {AXES.map((axis, idx) => {
          const angle = -Math.PI / 2 + idx * angleStep;
          const end = polarToCartesian(cx, cy, maxRadius, angle);
          const labelPt = polarToCartesian(cx, cy, maxRadius + 22, angle);
          return (
            <g key={axis.key}>
              <line
                x1={cx}
                y1={cy}
                x2={end.x}
                y2={end.y}
                stroke="var(--border)"
                strokeWidth="1"
              />
              <text
                x={labelPt.x}
                y={labelPt.y}
                textAnchor="middle"
                dominantBaseline="middle"
                className="radar-label"
              >
                {axis.label}
              </text>
            </g>
          );
        })}

        {/* Laptop polygons */}
        {laptops.map((laptop, idx) => {
          const color = SERIES_COLORS[idx % SERIES_COLORS.length];
          const points = AXES.map((axis, axisIdx) => {
            const val = laptop.normalized[axis.key] ?? 0;
            const r = (val / 10) * maxRadius;
            const angle = -Math.PI / 2 + axisIdx * angleStep;
            const pt = polarToCartesian(cx, cy, r, angle);
            return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
          }).join(' ');

          return (
            <polygon
              key={laptop.id}
              points={points}
              fill={color}
              fillOpacity="0.18"
              stroke={color}
              strokeWidth="2.2"
            />
          );
        })}
      </svg>

      <ul className="radar-legend">
        {laptops.map((laptop, idx) => (
          <li key={laptop.id} className="radar-legend-item">
            <span
              className="radar-swatch"
              style={{ backgroundColor: SERIES_COLORS[idx % SERIES_COLORS.length] }}
              aria-hidden="true"
            />
            <span>{laptop.name}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function PerformanceMeter({ rating }) {
  const clamped = Math.max(0, Math.min(10, Number(rating) || 0));
  const pct = (clamped / 10) * 100;

  return (
    <div className="perf-meter">
      <div className="perf-meter-head">
        <span>Performance</span>
        <span className="tabular-nums perf-meter-val">{clamped.toFixed(1)}/10</span>
      </div>
      <svg
        viewBox="0 0 200 10"
        className="perf-meter-svg"
        role="img"
        aria-label={`Overall performance rating ${clamped.toFixed(1)} out of 10`}
        preserveAspectRatio="none"
      >
        <rect
          x="0"
          y="1"
          width="200"
          height="8"
          rx="4"
          fill="var(--meter-track)"
        />
        <rect
          x="0"
          y="1"
          width={(pct * 2).toFixed(1)}
          height="8"
          rx="4"
          fill="var(--meter-fill)"
        />
      </svg>
    </div>
  );
}

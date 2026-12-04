import { useId } from 'react';

export function PerformanceMeter({ rating }) {
  const gradientId = useId();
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
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="var(--accent)" />
            <stop offset="100%" stopColor="var(--accent-secondary)" />
          </linearGradient>
        </defs>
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
          fill={`url(#${gradientId})`}
        />
      </svg>
    </div>
  );
}

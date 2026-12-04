import { useState } from 'react';

export function LaptopImage({ laptop, compact = false }) {
  const [failed, setFailed] = useState(false);

  if (!laptop.image || failed) {
    return (
      <span
        className={`laptop-thumb-fallback ${compact ? 'is-compact' : ''}`}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 120 72"
          width={compact ? 56 : 88}
          height={compact ? 34 : 52}
          fill="none"
        >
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
      </span>
    );
  }

  return (
    <img
      src={laptop.image}
      alt={laptop.name}
      loading="lazy"
      className={`laptop-thumb ${compact ? 'is-compact' : ''}`}
      onError={() => setFailed(true)}
    />
  );
}

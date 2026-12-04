import { useState } from 'react';

export function CompareTray({
  selectedLaptops,
  onRemove,
  onClear,
  onOpenComparison,
  onCopyShareLink,
}) {
  const [copied, setCopied] = useState(false);

  if (selectedLaptops.length === 0) {
    return null;
  }

  async function handleCopy() {
    await onCopyShareLink();
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="compare-tray" role="region" aria-label="Compare tray">
      <div className="container compare-tray-inner">
        <div className="tray-chips">
          {selectedLaptops.map((laptop) => (
            <span key={laptop.id} className="tray-chip">
              <span className="tray-chip-name">{laptop.name}</span>
              <button
                type="button"
                className="tray-chip-remove"
                aria-label={`Remove ${laptop.name} from compare`}
                onClick={() => onRemove(laptop.id)}
              >
                ×
              </button>
            </span>
          ))}
        </div>

        <div className="tray-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleCopy}
          >
            {copied ? 'Link copied' : 'Share link'}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onClear}
          >
            Clear
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={selectedLaptops.length < 2}
            onClick={onOpenComparison}
          >
            Compare ({selectedLaptops.length}/3)
          </button>
        </div>
      </div>
    </div>
  );
}

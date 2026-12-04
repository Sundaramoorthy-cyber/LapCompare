import { useState } from 'react';
import { matchLaptopFromLink } from '../utils/linkLookup.js';
import { formatINR, formatStorage } from '../utils/scoring.js';
import { LaptopImage } from './LaptopImage.jsx';

const SAMPLE_URL =
  'https://www.amazon.in/ASUS-Zenbook-14-OLED-Intel-Core-Ultra-7/dp/B0SAMPLE14';

export function LinkLookup({
  laptops,
  compareIds,
  wishlistIds,
  onToggleCompare,
  onToggleWishlist,
}) {
  const [urlInput, setUrlInput] = useState('');
  const [result, setResult] = useState(null);

  const compareFull = compareIds.length >= 3;

  function runLookup(inputValue) {
    const outcome = matchLaptopFromLink(inputValue, laptops);
    setResult(outcome);
  }

  function handleSubmit(e) {
    e.preventDefault();
    runLookup(urlInput);
  }

  const matchedLaptop =
    result?.status === 'matched'
      ? laptops.find((l) => l.id === result.laptop.id) || result.laptop
      : null;

  const isCompared = matchedLaptop ? compareIds.includes(matchedLaptop.id) : false;
  const isWishlisted = matchedLaptop ? wishlistIds.includes(matchedLaptop.id) : false;

  return (
    <section className="lookup-section" aria-labelledby="lookup-heading">
      <div className="lookup-header">
        <h2 id="lookup-heading">Amazon / Flipkart Link Lookup</h2>
        <p>
          Paste an Amazon or Flipkart product URL to match it against our 12-laptop catalog. Links are matched from the URL text only — nothing is fetched or opened.
        </p>
      </div>

      <form className="lookup-form" onSubmit={handleSubmit} noValidate>
        <div className="lookup-field">
          <label htmlFor="link-lookup-input">Product URL</label>
          <input
            id="link-lookup-input"
            type="url"
            className="input-control"
            placeholder="https://www.amazon.in/Apple-MacBook-Air-M2/dp/..."
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
          />
        </div>

        <div className="lookup-buttons">
          <button type="submit" className="btn btn-primary">
            Look up specs
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setUrlInput(SAMPLE_URL);
              runLookup(SAMPLE_URL);
            }}
          >
            Try sample link
          </button>
          {urlInput && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setUrlInput('');
                setResult(null);
              }}
            >
              Clear
            </button>
          )}
        </div>
      </form>

      {result && result.status !== 'matched' && (
        <p className="inline-error" role="alert">
          {result.message}
        </p>
      )}

      {matchedLaptop && (
        <div className="lookup-result" aria-live="polite">
          <div className="lookup-result-top">
            <div className="lookup-result-identity">
              <LaptopImage laptop={matchedLaptop} compact />
              <div>
                <span className="verdict-badge">Matched from link text</span>
                <h3>{matchedLaptop.name}</h3>
                <p className="lookup-sub">
                  {matchedLaptop.brand} · <strong className="tabular-nums">{formatINR(matchedLaptop.price)}</strong> ·{' '}
                  <span className="tabular-nums">{matchedLaptop.matchScore}% profile match</span>
                </p>
              </div>
            </div>
            <div className="lookup-result-actions">
              <button
                type="button"
                className={`btn ${isCompared ? 'btn-primary' : 'btn-secondary'}`}
                aria-pressed={isCompared}
                disabled={!isCompared && compareFull}
                onClick={() => onToggleCompare(matchedLaptop.id)}
              >
                {isCompared
                  ? 'Added to compare'
                  : compareFull
                  ? 'Compare tray full (3 max)'
                  : 'Add to compare'}
              </button>
              <button
                type="button"
                className={`btn btn-secondary ${isWishlisted ? 'is-wishlisted' : ''}`}
                aria-pressed={isWishlisted}
                onClick={() => onToggleWishlist(matchedLaptop.id)}
              >
                {isWishlisted ? 'Saved' : 'Save'}
              </button>
            </div>
          </div>

          <dl className="lookup-specs">
            <div>
              <dt>CPU</dt>
              <dd>{matchedLaptop.cpuName} ({matchedLaptop.cpuScore}/10)</dd>
            </div>
            <div>
              <dt>GPU</dt>
              <dd>{matchedLaptop.gpuName} ({matchedLaptop.gpuScore}/10)</dd>
            </div>
            <div>
              <dt>Memory &amp; Storage</dt>
              <dd className="tabular-nums">
                {matchedLaptop.ram} GB RAM · {formatStorage(matchedLaptop.storage)} SSD
              </dd>
            </div>
            <div>
              <dt>Battery &amp; Weight</dt>
              <dd className="tabular-nums">
                {matchedLaptop.battery} hrs · {matchedLaptop.weight} kg
              </dd>
            </div>
            <div>
              <dt>Display</dt>
              <dd>{matchedLaptop.display}</dd>
            </div>
            <div>
              <dt>Performance &amp; Rating</dt>
              <dd className="tabular-nums">
                {matchedLaptop.performanceRating}/10 perf · {matchedLaptop.rating}/5 rating
              </dd>
            </div>
          </dl>
        </div>
      )}
    </section>
  );
}

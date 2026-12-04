import { useState } from 'react';
import { formatINR } from '../utils/scoring.js';

export function HeadToHeadForm({ laptops, onComparePair }) {
  const [firstId, setFirstId] = useState('');
  const [secondId, setSecondId] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    if (!firstId || !secondId) {
      setError('Please choose two laptops before comparing.');
      return;
    }
    if (firstId === secondId) {
      setError('Please select two different laptops to compare side by side.');
      return;
    }
    setError('');
    onComparePair([firstId, secondId]);
  }

  return (
    <section className="h2h-section" aria-labelledby="h2h-heading">
      <div className="h2h-header">
        <h2 id="h2h-heading">Quick Head-to-Head</h2>
        <p>Already have two models in mind? Pick them directly to jump straight to the spec sheet.</p>
      </div>

      <form className="h2h-form" onSubmit={handleSubmit} noValidate>
        <div className="h2h-field">
          <label htmlFor="h2h-first">First laptop</label>
          <select
            id="h2h-first"
            className="input-control"
            value={firstId}
            onChange={(e) => {
              setFirstId(e.target.value);
              if (error) setError('');
            }}
          >
            <option value="">Select a laptop...</option>
            {laptops.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} ({formatINR(item.price)})
              </option>
            ))}
          </select>
        </div>

        <div className="h2h-field">
          <label htmlFor="h2h-second">Second laptop</label>
          <select
            id="h2h-second"
            className="input-control"
            value={secondId}
            onChange={(e) => {
              setSecondId(e.target.value);
              if (error) setError('');
            }}
          >
            <option value="">Select a laptop...</option>
            {laptops.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} ({formatINR(item.price)})
              </option>
            ))}
          </select>
        </div>

        <div className="h2h-submit">
          <button type="submit" className="btn btn-primary btn-full">
            Compare head-to-head
          </button>
        </div>
      </form>

      {error && (
        <p className="inline-error" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}

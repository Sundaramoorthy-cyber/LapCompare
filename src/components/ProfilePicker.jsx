import { PROFILES, SPEC_KEYS, SPEC_LABELS } from '../data/profiles.js';

const PROFILE_ICONS = {
  gamer: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="2" y="6" width="20" height="12" rx="4" />
      <path d="M6 12h4M8 10v4M15 11h.01M18 13h.01" />
    </svg>
  ),
  student: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
      <path d="M6 12v5c3 3 9 3 12 0v-5" />
    </svg>
  ),
  coder: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <polyline points="16 18 22 12 16 6" />
      <polyline points="8 6 2 12 8 18" />
    </svg>
  ),
  business: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="2" y="7" width="20" height="14" rx="2" />
      <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
    </svg>
  ),
  creator: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M12 19l7-7 3 3-7 7-3-3z" />
      <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
    </svg>
  ),
  traveller: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" />
    </svg>
  ),
};

export function ProfilePicker({
  activeProfileId,
  onSelectProfile,
  isCustomMode,
  onToggleCustomMode,
  customWeights,
  onChangeCustomWeight,
}) {
  return (
    <section className="hero-section" aria-labelledby="hero-heading">
      <div className="hero-header">
        <h1 id="hero-heading">Who are you buying this laptop for?</h1>
        <p>
          Pick your profile and set your budget. LapCompare scores every model in plain language so you can reach a clear decision in under 30 seconds.
        </p>
      </div>

      <div className="profile-grid" role="group" aria-label="User profiles">
        {PROFILES.map((profile) => {
          const selected = !isCustomMode && activeProfileId === profile.id;
          return (
            <button
              key={profile.id}
              type="button"
              className={`profile-card ${selected ? 'is-selected' : ''}`}
              aria-pressed={selected}
              onClick={() => onSelectProfile(profile.id)}
            >
              <span className="profile-icon">{PROFILE_ICONS[profile.id]}</span>
              <span className="profile-text">
                <span className="profile-name">{profile.label}</span>
                <span className="profile-tagline">{profile.tagline}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="custom-priority-bar">
        <button
          type="button"
          className={`btn ${isCustomMode ? 'btn-primary' : 'btn-secondary'}`}
          aria-pressed={isCustomMode}
          onClick={onToggleCustomMode}
        >
          {isCustomMode ? 'Using Custom Priorities' : 'Custom priorities'}
        </button>
        <span className="custom-hint">
          {isCustomMode
            ? 'Adjust the sliders below (0 = ignore, 5 = top priority) to re-rank live.'
            : 'Want full control? Fine-tune what matters most to you.'}
        </span>
      </div>

      {isCustomMode && (
        <div className="custom-sliders-panel" aria-label="Custom priority weights">
          {SPEC_KEYS.map((key) => (
            <div key={key} className="weight-slider-item">
              <div className="weight-slider-head">
                <label htmlFor={`weight-${key}`}>{SPEC_LABELS[key]}</label>
                <span className="tabular-nums weight-badge">{customWeights[key]}/5</span>
              </div>
              <input
                id={`weight-${key}`}
                type="range"
                min="0"
                max="5"
                step="1"
                value={customWeights[key]}
                onChange={(e) => onChangeCustomWeight(key, Number(e.target.value))}
              />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

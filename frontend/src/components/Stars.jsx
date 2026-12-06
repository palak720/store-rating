export function RatingValue({ value }) {
  return value == null ? <span className="muted">Not rated</span> : <span className="rating-value">★ {Number(value).toFixed(1)}</span>;
}

// Clickable 1–5 picker.
export function StarPicker({ value, onChange, disabled }) {
  return (
    <div className="stars" role="radiogroup" aria-label="Your rating">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} star${n > 1 ? 's' : ''}`}
          className={n <= (value || 0) ? 'star on' : 'star'}
          disabled={disabled}
          onClick={() => onChange(n)}
        >
          ★
        </button>
      ))}
    </div>
  );
}

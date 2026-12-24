export function FormField({
  id,
  label,
  type = 'text',
  value,
  onChange,
  error,
  hint,
  required = false,
  autoComplete,
  placeholder,
  disabled = false,
  as = 'input',
  children,
  ...props
}) {
  const inputId = id || label.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const errorId = `${inputId}-error`;
  const hintId = `${inputId}-hint`;

  const describedBy = [error ? errorId : null, hint ? hintId : null]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="form-field">
      <label className="form-field__label" htmlFor={inputId}>
        {label}
        {required && (
          <span aria-hidden="true" style={{ color: 'var(--color-error)', marginLeft: '0.2rem' }}>
            *
          </span>
        )}
      </label>

      {as === 'select' ? (
        <select
          id={inputId}
          className={`form-field__select ${error ? 'form-field__input--error' : ''}`}
          value={value}
          onChange={onChange}
          required={required}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy || undefined}
          {...props}
        >
          {children}
        </select>
      ) : (
        <input
          id={inputId}
          type={type}
          className={`form-field__input ${error ? 'form-field__input--error' : ''}`}
          value={value}
          onChange={onChange}
          required={required}
          autoComplete={autoComplete}
          placeholder={placeholder}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy || undefined}
          {...props}
        />
      )}

      {hint && !error && (
        <span id={hintId} className="form-field__hint">
          {hint}
        </span>
      )}

      {error && (
        <span id={errorId} className="form-field__error" role="alert">
          {error}
        </span>
      )}
    </div>
  );
}

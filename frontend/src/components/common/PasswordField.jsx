import { forwardRef, useId } from 'react';

const PasswordField = forwardRef(function PasswordField(
  {
    label,
    error,
    showPassword,
    onToggleVisibility,
    className = '',
    inputClassName = '',
    wrapperClassName = '',
    id,
    ...props
  },
  ref
) {
  const generatedId = useId();
  const inputId = id || generatedId;

  return (
    <div className={wrapperClassName}>
      {label && <label htmlFor={inputId} className="block text-sm font-medium mb-1">{label}</label>}
      <div className="relative">
        <input
          {...props}
          id={inputId}
          ref={ref}
          type={showPassword ? 'text' : 'password'}
          className={`input-field pr-16 ${inputClassName} ${className}`.trim()}
        />
        <button
          type="button"
          onClick={onToggleVisibility}
          className="absolute inset-y-0 right-3 text-sm font-medium text-primary hover:text-primary-dark"
          aria-label={showPassword ? 'Hide password' : 'Show password'}
          aria-pressed={showPassword}
        >
          {showPassword ? 'Hide' : 'Show'}
        </button>
      </div>
      {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
    </div>
  );
});

export default PasswordField;

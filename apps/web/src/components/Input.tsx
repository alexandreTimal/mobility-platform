import type { InputHTMLAttributes, ForwardRefExoticComponent, RefAttributes } from 'react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
}

export const Input: ForwardRefExoticComponent<InputProps & RefAttributes<HTMLInputElement>> = (
  {
    label,
    error,
    hint,
    required = false,
    id,
    className = '',
    disabled,
    readOnly,
    'aria-describedby': ariaDescribedBy,
    ...props
  },
  ref
) => {
  const inputId = id || label.toLowerCase().replace(/\s+/g, '-');
  const errorId = error ? `${inputId}-error` : undefined;
  const hintId = hint ? `${inputId}-hint` : undefined;

  const describedBy = [ariaDescribedBy, errorId, hintId].filter(Boolean).join(' ') || undefined;

  return (
    <div className="w-full">
      <label
        htmlFor={inputId}
        className="block text-sm font-medium text-[var(--color-texte)] mb-1.5"
      >
        {label}
        {required && (
          <span className="text-[var(--color-erreur-texte)] ml-1" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <input
        ref={ref}
        id={inputId}
        disabled={disabled}
        readOnly={readOnly}
        required={required}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={describedBy}
        aria-required={required}
        className={`
          w-full px-3 py-2
          bg-[var(--color-surface)] border rounded-md
          text-[var(--color-texte)] placeholder-[var(--color-texte-desactive)]
          transition-colors duration-200
          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-focus-ecart)]
          disabled:opacity-50 disabled:cursor-not-allowed
          read-only:bg-[var(--color-surface-alt)]
          ${error
            ? 'border-[var(--color-erreur-bordure)] focus-visible:ring-[var(--color-erreur-bordure)]'
            : 'border-[var(--color-bordure)] hover:border-[var(--color-action)]'
          }
          ${className}
        `}
        {...props}
      />
      {error && (
        <p id={errorId} className="mt-1.5 text-sm text-[var(--color-erreur-texte)]" role="alert">
          {error}
        </p>
      )}
      {hint && !error && (
        <p id={hintId} className="mt-1.5 text-sm text-[var(--color-texte-secondaire)]">
          {hint}
        </p>
      )}
    </div>
  );
};

Input.displayName = 'Input';
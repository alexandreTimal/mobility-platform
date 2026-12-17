import type { SelectHTMLAttributes, ForwardRefExoticComponent, RefAttributes } from 'react';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  options: SelectOption[];
  placeholder?: string;
}

export const Select: ForwardRefExoticComponent<SelectProps & RefAttributes<HTMLSelectElement>> = (
  {
    label,
    error,
    hint,
    required = false,
    options,
    placeholder,
    id,
    className = '',
    disabled,
    'aria-describedby': ariaDescribedBy,
    ...props
  },
  ref
) => {
  const selectId = id || label.toLowerCase().replace(/\s+/g, '-');
  const errorId = error ? `${selectId}-error` : undefined;
  const hintId = hint ? `${selectId}-hint` : undefined;

  const describedBy = [ariaDescribedBy, errorId, hintId].filter(Boolean).join(' ') || undefined;

  return (
    <div className="w-full">
      <label
        htmlFor={selectId}
        className="block text-sm font-medium text-[var(--color-texte)] mb-1.5"
      >
        {label}
        {required && (
          <span className="text-[var(--color-erreur-texte)] ml-1" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <select
        ref={ref}
        id={selectId}
        disabled={disabled}
        required={required}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={describedBy}
        aria-required={required}
        className={`
          w-full px-3 py-2 pr-10
          bg-[var(--color-surface)] border rounded-md
          text-[var(--color-texte)]
          appearance-none
          bg-[url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236e5049' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")]
          bg-[right_0.5rem_center]
          bg-no-repeat
          transition-colors duration-200
          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-focus-ecart)]
          disabled:opacity-50 disabled:cursor-not-allowed
          ${error
            ? 'border-[var(--color-erreur-bordure)] focus-visible:ring-[var(--color-erreur-bordure)]'
            : 'border-[var(--color-bordure)] hover:border-[var(--color-action)]'
          }
          ${className}
        `}
        {...props}
      >
        {placeholder && (
          <option value="" disabled={!required}>
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option key={option.value} value={option.value} disabled={option.disabled}>
            {option.label}
          </option>
        ))}
      </select>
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

Select.displayName = 'Select';
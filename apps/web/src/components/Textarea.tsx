import type { TextareaHTMLAttributes, ForwardRefExoticComponent, RefAttributes } from 'react';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
}

export const Textarea: ForwardRefExoticComponent<TextareaProps & RefAttributes<HTMLTextAreaElement>> = (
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
  const textareaId = id || label.toLowerCase().replace(/\s+/g, '-');
  const errorId = error ? `${textareaId}-error` : undefined;
  const hintId = hint ? `${textareaId}-hint` : undefined;

  const describedBy = [ariaDescribedBy, errorId, hintId].filter(Boolean).join(' ') || undefined;

  return (
    <div className="w-full">
      <label
        htmlFor={textareaId}
        className="block text-sm font-medium text-[var(--color-texte)] mb-1.5"
      >
        {label}
        {required && (
          <span className="text-[var(--color-erreur-texte)] ml-1" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <textarea
        ref={ref}
        id={textareaId}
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
          resize-y min-h-[100px]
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

Textarea.displayName = 'Textarea';
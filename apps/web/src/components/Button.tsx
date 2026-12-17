import type { ButtonHTMLAttributes, ForwardRefExoticComponent, RefAttributes } from 'react';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  loading?: boolean;
}

export const Button: ForwardRefExoticComponent<ButtonProps & RefAttributes<HTMLButtonElement>> = (
  {
    children,
    variant = 'primary',
    size = 'md',
    fullWidth = false,
    loading = false,
    disabled,
    className = '',
    type = 'button',
    ...props
  },
  ref
) => {
  const baseStyles =
    'inline-flex items-center justify-center font-medium transition-colors duration-200 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';

  const variantStyles = {
    primary: 'bg-[var(--color-action)] text-[var(--color-texte-sur-action)] hover:bg-[var(--color-action-survol)] focus-visible:ring-[var(--color-focus)]',
    secondary: 'bg-[var(--color-secondaire)] text-[var(--color-texte-sur-action)] hover:bg-[var(--color-secondaire-600)] focus-visible:ring-[var(--color-focus)]',
    outline: 'border-2 border-[var(--color-action)] text-[var(--color-action)] hover:bg-[var(--color-selection)] focus-visible:ring-[var(--color-focus)]',
    ghost: 'text-[var(--color-action)] hover:bg-[var(--color-selection)] focus-visible:ring-[var(--color-focus)]',
    danger: 'bg-[var(--color-erreur-texte)] text-white hover:bg-[var(--color-erreur-bordure)] focus-visible:ring-[var(--color-erreur-bordure)]',
  };

  const sizeStyles = {
    sm: 'px-3 py-1.5 text-sm gap-1.5',
    md: 'px-4 py-2 text-base gap-2',
    lg: 'px-6 py-3 text-lg gap-2.5',
  };

  const widthStyle = fullWidth ? 'w-full' : '';

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${widthStyle} ${className}`}
      aria-busy={loading}
      {...props}
    >
      {loading && (
        <svg
          className="animate-spin h-4 w-4"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      )}
      {children}
    </button>
  );
};

Button.displayName = 'Button';
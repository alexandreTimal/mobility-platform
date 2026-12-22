import { forwardRef, type LabelHTMLAttributes } from 'react';

export interface LabelProps extends Omit<LabelHTMLAttributes<HTMLLabelElement>, 'htmlFor'> {
  htmlFor: string;
  required?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const Label = forwardRef<HTMLLabelElement, LabelProps>(function Label(
  { children, htmlFor, required = false, size = 'md', className = '', ...props },
  ref,
) {
  const sizeStyles = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
  };

  return (
    <label
      ref={ref}
      htmlFor={htmlFor}
      className={`block font-medium text-[var(--color-texte)] ${sizeStyles[size]} ${className}`}
      {...props}
    >
      {children}
      {required && (
        <span className="text-[var(--color-erreur-texte)] ml-1" aria-hidden="true">
          *
        </span>
      )}
    </label>
  );
});

Label.displayName = 'Label';

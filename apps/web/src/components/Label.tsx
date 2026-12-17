import type { LabelHTMLAttributes, ForwardRefExoticComponent, RefAttributes } from 'react';

export interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  required?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const Label: ForwardRefExoticComponent<LabelProps & RefAttributes<HTMLLabelElement>> = (
  { children, required = false, size = 'md', className = '', ...props },
  ref
) => {
  const sizeStyles = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
  };

  return (
    <label
      ref={ref}
      className="block font-medium text-[var(--color-texte)] ${sizeStyles[size]} ${className}"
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
};

Label.displayName = 'Label';
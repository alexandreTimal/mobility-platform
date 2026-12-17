import type { HTMLAttributes, ForwardRefExoticComponent, RefAttributes, ReactNode } from 'react';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'outlined' | 'elevated';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  interactive?: boolean;
}

export const Card: ForwardRefExoticComponent<CardProps & RefAttributes<HTMLDivElement>> = (
  {
    children,
    variant = 'default',
    padding = 'md',
    interactive = false,
    className = '',
    ...props
  },
  ref
) => {
  const variantStyles = {
    default: 'bg-[var(--color-surface)] border border-[var(--color-bordure-subtile)]',
    outlined: 'bg-transparent border-2 border-[var(--color-bordure)]',
    elevated: 'bg-[var(--color-surface)] shadow-[var(--shadow-2)] border border-[var(--color-bordure-subtile)]',
  };

  const paddingStyles = {
    none: '',
    sm: 'p-3',
    md: 'p-5',
    lg: 'p-7',
  };

  const interactiveStyles = interactive
    ? 'transition-all duration-200 hover:shadow-[var(--shadow-2)] hover:border-[var(--color-action)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-focus-ecart)]'
    : '';

  return (
    <div
      ref={ref}
      className={`${variantStyles[variant]} ${paddingStyles[padding]} rounded-lg ${interactiveStyles} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

Card.displayName = 'Card';

export interface CardHeaderProps extends HTMLAttributes<HTMLDivElement> {}

export const CardHeader: ForwardRefExoticComponent<CardHeaderProps & RefAttributes<HTMLDivElement>> = (
  { children, className = '', ...props },
  ref
) => (
  <div ref={ref} className="mb-4 ${className}" {...props}>
    {children}
  </div>
);

CardHeader.displayName = 'CardHeader';

export interface CardTitleProps extends HTMLAttributes<HTMLHeadingElement> {
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
}

export const CardTitle: ForwardRefExoticComponent<CardTitleProps & RefAttributes<HTMLHeadingElement>> = (
  { children, as: Component = 'h3', className = '', ...props },
  ref
) => (
  <Component
    ref={ref}
    className="text-[var(--text-h3)] font-semibold text-[var(--color-texte)] ${className}"
    {...props}
  >
    {children}
  </Component>
);

CardTitle.displayName = 'CardTitle';

export interface CardDescriptionProps extends HTMLAttributes<HTMLParagraphElement> {}

export const CardDescription: ForwardRefExoticComponent<CardDescriptionProps & RefAttributes<HTMLParagraphElement>> = (
  { children, className = '', ...props },
  ref
) => (
  <p ref={ref} className="mt-1 text-[var(--text-corps)] text-[var(--color-texte-secondaire)] ${className}" {...props}>
    {children}
  </p>
);

CardDescription.displayName = 'CardDescription';

export interface CardContentProps extends HTMLAttributes<HTMLDivElement> {}

export const CardContent: ForwardRefExoticComponent<CardContentProps & RefAttributes<HTMLDivElement>> = (
  { children, className = '', ...props },
  ref
) => (
  <div ref={ref} className="${className}" {...props}>
    {children}
  </div>
);

CardContent.displayName = 'CardContent';

export interface CardFooterProps extends HTMLAttributes<HTMLDivElement> {}

export const CardFooter: ForwardRefExoticComponent<CardFooterProps & RefAttributes<HTMLDivElement>> = (
  { children, className = '', ...props },
  ref
) => (
  <div ref={ref} className="mt-4 flex items-center gap-2 ${className}" {...props}>
    {children}
  </div>
);

CardFooter.displayName = 'CardFooter';
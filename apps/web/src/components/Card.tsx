import {
  forwardRef,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
} from 'react';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'outlined' | 'elevated';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  interactive?: boolean;
}

export const Card = forwardRef<HTMLDivElement, CardProps>(function Card(
  { children, variant = 'default', padding = 'md', interactive = false, onClick, onKeyDown, className = '', ...props },
  ref,
) {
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

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (interactive && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      onClick?.(event as unknown as ReactMouseEvent<HTMLDivElement>);
    }
    onKeyDown?.(event);
  };

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: interactive card div
    <div
      ref={ref}
      role={interactive || onClick ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      className={`${variantStyles[variant]} ${paddingStyles[padding]} rounded-lg ${interactiveStyles} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
});

Card.displayName = 'Card';

export interface CardHeaderProps extends HTMLAttributes<HTMLDivElement> {}

export const CardHeader = forwardRef<HTMLDivElement, CardHeaderProps>(function CardHeader(
  { children, className = '', ...props },
  ref,
) {
  return (
    <div ref={ref} className={`mb-4 ${className}`} {...props}>
      {children}
    </div>
  );
});

CardHeader.displayName = 'CardHeader';

export interface CardTitleProps extends HTMLAttributes<HTMLHeadingElement> {
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
}

export const CardTitle = forwardRef<HTMLHeadingElement, CardTitleProps>(function CardTitle(
  { children, as: Component = 'h3', className = '', ...props },
  ref,
) {
  return (
    <Component
      ref={ref}
      className={`text-[var(--text-h3)] font-semibold text-[var(--color-texte)] ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
});

CardTitle.displayName = 'CardTitle';

export interface CardDescriptionProps extends HTMLAttributes<HTMLParagraphElement> {}

export const CardDescription = forwardRef<HTMLParagraphElement, CardDescriptionProps>(function CardDescription(
  { children, className = '', ...props },
  ref,
) {
  return (
    <p
      ref={ref}
      className={`mt-1 text-[var(--text-corps)] text-[var(--color-texte-secondaire)] ${className}`}
      {...props}
    >
      {children}
    </p>
  );
});

CardDescription.displayName = 'CardDescription';

export interface CardContentProps extends HTMLAttributes<HTMLDivElement> {}

export const CardContent = forwardRef<HTMLDivElement, CardContentProps>(function CardContent(
  { children, className = '', ...props },
  ref,
) {
  return (
    <div ref={ref} className={className} {...props}>
      {children}
    </div>
  );
});

CardContent.displayName = 'CardContent';

export interface CardFooterProps extends HTMLAttributes<HTMLDivElement> {}

export const CardFooter = forwardRef<HTMLDivElement, CardFooterProps>(function CardFooter(
  { children, className = '', ...props },
  ref,
) {
  return (
    <div ref={ref} className={`mt-4 flex items-center gap-2 ${className}`} {...props}>
      {children}
    </div>
  );
});

CardFooter.displayName = 'CardFooter';

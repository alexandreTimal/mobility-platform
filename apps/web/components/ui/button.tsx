import type { LucideIcon } from 'lucide-react';
import type { ComponentPropsWithRef } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'danger';

type ButtonProps = ComponentPropsWithRef<'button'> & {
  /** Un seul bouton primaire par zone ; `danger` est réservé aux actions destructives. */
  variant?: ButtonVariant;
  /** Icône Lucide décorative, affichée avant le libellé (l'information reste portée par le texte). */
  icon?: LucideIcon;
};

/**
 * « Bouton » de la charte (docs/charte/composants.md) : libellé verbal obligatoire
 * (« Valider mes vœux », jamais « OK »), cible ≥ 44 px, focus visible hérité du thème.
 * Si le bouton est désactivé, écrire la raison à côté dans l'écran appelant.
 */
export function Button({
  variant = 'primary',
  icon: Icon,
  type = 'button',
  className,
  children,
  ...props
}: ButtonProps) {
  const classes = ['is-btn', `is-btn--${variant}`, className].filter(Boolean).join(' ');
  return (
    <button type={type} className={classes} {...props}>
      {Icon ? <Icon aria-hidden size={20} /> : null}
      {children}
    </button>
  );
}

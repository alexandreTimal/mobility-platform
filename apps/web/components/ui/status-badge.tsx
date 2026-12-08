import { CircleCheck, CircleX, Clock, Info, ListOrdered, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

/** Correspondance état → icône fixée par la charte. */
const ICONS = {
  succes: CircleCheck,
  alerte: Clock,
  erreur: CircleX,
  info: Info,
  neutre: ListOrdered,
} satisfies Record<string, LucideIcon>;

export type StatusBadgeState = keyof typeof ICONS;

type StatusBadgeProps = {
  /** État affiché ; l'information est portée par le libellé et l'icône, jamais par la seule couleur. */
  state: StatusBadgeState;
  /** Libellé court qui nomme l'état (« Non affecté », « Vœux enregistrés »). */
  children: ReactNode;
};

/**
 * « BadgeEtat » de la charte (docs/charte/composants.md) : toujours icône + libellé + couleur.
 * Jamais cliquable : pour une action, utiliser `Button`.
 */
export function StatusBadge({ state, children }: StatusBadgeProps) {
  const Icon = ICONS[state];
  return (
    <span className={`is-badge is-badge--${state}`}>
      <Icon aria-hidden size={16} />
      {children}
    </span>
  );
}

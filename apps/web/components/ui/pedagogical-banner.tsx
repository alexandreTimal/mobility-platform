import { FICTIONAL_PARTNERSHIPS_NOTICE } from '@mobility/shared';
import { FlaskConical } from 'lucide-react';

/**
 * « BandeauPedagogique » de la charte (docs/charte/composants.md) : mention obligatoire
 * « Projet pédagogique : partenariats fictifs » en haut de chaque écran (AD-10), y compris
 * connexion, erreur et résultat. Premier enfant de `<body>`, sans bouton de fermeture ni animation.
 */
export function PedagogicalBanner() {
  return (
    <div className="is-banner" role="note" aria-label="Mention">
      <FlaskConical aria-hidden size={16} />
      <span className="is-banner__text">{FICTIONAL_PARTNERSHIPS_NOTICE}</span>
    </div>
  );
}

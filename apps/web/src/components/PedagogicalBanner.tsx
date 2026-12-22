import { FICTIONAL_PARTNERSHIPS_NOTICE } from '@mobility/shared';
import { FlaskConical } from 'lucide-react';

export function PedagogicalBanner() {
  return (
    <div className="is-banner" role="note" aria-label="Mention">
      <FlaskConical aria-hidden size={16} />
      <span className="is-banner__text">{FICTIONAL_PARTNERSHIPS_NOTICE}</span>
    </div>
  );
}

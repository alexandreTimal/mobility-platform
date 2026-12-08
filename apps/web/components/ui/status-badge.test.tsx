// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StatusBadge, type StatusBadgeState } from './status-badge';

describe('StatusBadge', () => {
  it("porte l'information par le libellé, pas par la seule couleur", () => {
    render(<StatusBadge state="erreur">Non affecté</StatusBadge>);
    const badge = screen.getByText('Non affecté');
    expect(badge).toHaveClass('is-badge', 'is-badge--erreur');
  });

  it("masque l'icône aux lecteurs d'écran", () => {
    const { container } = render(<StatusBadge state="succes">Vœux enregistrés</StatusBadge>);
    const icon = container.querySelector('svg');
    expect(icon).toHaveAttribute('aria-hidden', 'true');
  });

  it('accepte les cinq états de la charte', () => {
    const states: StatusBadgeState[] = ['succes', 'alerte', 'erreur', 'info', 'neutre'];
    for (const state of states) {
      const { unmount } = render(<StatusBadge state={state}>Libellé</StatusBadge>);
      expect(screen.getByText('Libellé')).toHaveClass(`is-badge--${state}`);
      unmount();
    }
  });
});

// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button } from './button';

describe('Button', () => {
  it('rend un bouton nommé par son libellé, de type button par défaut', () => {
    render(<Button>Valider mes vœux</Button>);
    const button = screen.getByRole('button', { name: 'Valider mes vœux' });
    expect(button).toHaveAttribute('type', 'button');
    expect(button).toHaveClass('is-btn', 'is-btn--primary');
  });

  it('applique la variante demandée', () => {
    render(<Button variant="danger">Supprimer la configuration</Button>);
    expect(screen.getByRole('button', { name: 'Supprimer la configuration' })).toHaveClass('is-btn--danger');
  });

  it("masque l'icône aux lecteurs d'écran : le nom accessible reste le libellé", async () => {
    const { CircleCheck } = await import('lucide-react');
    render(<Button icon={CircleCheck}>Enregistrer</Button>);
    expect(screen.getByRole('button')).toHaveAccessibleName('Enregistrer');
  });

  it('déclenche l’action au clic et au clavier', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Lancer la simulation</Button>);
    const button = screen.getByRole('button', { name: 'Lancer la simulation' });
    await user.click(button);
    button.focus();
    await user.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it('ne déclenche rien quand il est désactivé', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Publier les résultats
      </Button>,
    );
    await user.click(screen.getByRole('button', { name: 'Publier les résultats' }));
    expect(onClick).not.toHaveBeenCalled();
  });
});

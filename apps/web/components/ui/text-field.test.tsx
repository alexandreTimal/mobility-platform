// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { TextField } from './text-field';

describe('TextField', () => {
  it('relie le libellé au champ : le champ est trouvable par son libellé', async () => {
    const user = userEvent.setup();
    render(<TextField label="Moyenne générale" />);
    const input = screen.getByLabelText('Moyenne générale');
    await user.type(input, '14,62');
    expect(input).toHaveValue('14,62');
  });

  it("relie l'aide au champ par aria-describedby", () => {
    render(<TextField label="Score TOEIC" help="Entre 10 et 990." />);
    expect(screen.getByLabelText('Score TOEIC')).toHaveAccessibleDescription('Entre 10 et 990.');
  });

  it("signale l'erreur au champ, avec le préfixe « Erreur : » et la correction", () => {
    render(<TextField label="Moyenne générale" error="utilise une virgule pour les décimales. Essaie 14,62." />);
    const input = screen.getByLabelText('Moyenne générale');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Erreur\u00a0: utilise une virgule pour les décimales. Essaie 14,62.');
  });

  it("n'est pas marqué invalide sans erreur", () => {
    render(<TextField label="Ville" />);
    expect(screen.getByLabelText('Ville')).not.toHaveAttribute('aria-invalid');
  });

  it("cumule l'aide et l'erreur dans la description accessible", () => {
    render(<TextField label="Score TOEIC" help="Entre 10 et 990." error="indique un nombre entier. Essaie 785." />);
    expect(screen.getByLabelText('Score TOEIC')).toHaveAccessibleDescription(
      'Entre 10 et 990. Erreur\u00a0: indique un nombre entier. Essaie 785.',
    );
  });
});

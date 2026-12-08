// @vitest-environment jsdom
import { FICTIONAL_PARTNERSHIPS_NOTICE } from '@mobility/shared';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PedagogicalBanner } from './pedagogical-banner';

describe('PedagogicalBanner', () => {
  it('affiche la mention obligatoire dans une note accessible', () => {
    render(<PedagogicalBanner />);
    const banner = screen.getByRole('note', { name: 'Mention' });
    expect(banner).toHaveTextContent(FICTIONAL_PARTNERSHIPS_NOTICE);
    expect(banner).toHaveClass('is-banner');
  });

  it("n'offre aucun bouton de fermeture", () => {
    render(<PedagogicalBanner />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});

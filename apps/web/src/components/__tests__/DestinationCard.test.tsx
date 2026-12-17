import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { DestinationCard, DestinationCardList } from '../DestinationCard';

const mockDestination = {
  id: '1',
  slug: 'univ-test',
  name: 'Université de Test',
  city: 'Paris',
  country: 'France',
  countryCode: 'FR',
  continent: 'europe',
  website: 'https://example.com',
  engineeringPrograms: 'Informatique, Mécanique',
  description: 'Une excellente université pour les études d\'ingénieur.',
  ranking: { the2027: 42, qs2027: 35 },
  teachingLanguages: ['Français', 'Anglais'],
  seats: 10,
  minGpa: 3.0,
  minEnglishLevel: 'B2',
  tuitionFeesEur: 0,
  costOfLiving: {
    total_monthly_eur: 1200,
    housing_eur: 600,
    food_eur: 400,
    transport_eur: 200,
  },
  selectivityLabel: 'selective' as const,
};

describe('DestinationCard', () => {
  it('renders destination name and location', () => {
    render(<DestinationCard destination={mockDestination} />);
    expect(screen.getByText('Université de Test')).toBeInTheDocument();
    expect(screen.getByText('Paris, France')).toBeInTheDocument();
  });

  it('renders continent with color indicator', () => {
    render(<DestinationCard destination={mockDestination} />);
    expect(screen.getByText('europe')).toBeInTheDocument();
  });

  it('renders teaching languages', () => {
    render(<DestinationCard destination={mockDestination} />);
    expect(screen.getByText('Français')).toBeInTheDocument();
    expect(screen.getByText('Anglais')).toBeInTheDocument();
  });

  it('renders selectivity badge', () => {
    render(<DestinationCard destination={mockDestination} />);
    expect(screen.getByText('Sélective')).toBeInTheDocument();
  });

  it('renders ranking when showRanking is true', () => {
    render(<DestinationCard destination={mockDestination} showRanking={true} />);
    expect(screen.getByText('THE 2027: #42')).toBeInTheDocument();
    expect(screen.getByText('QS 2027: #35')).toBeInTheDocument();
  });

  it('hides ranking when showRanking is false', () => {
    render(<DestinationCard destination={mockDestination} showRanking={false} />);
    expect(screen.queryByText('THE 2027: #42')).not.toBeInTheDocument();
  });

  it('renders cost of living when showCostOfLiving is true', () => {
    render(<DestinationCard destination={mockDestination} showCostOfLiving={true} />);
    expect(screen.getByText('1 200 €/mois')).toBeInTheDocument();
  });

  it('renders seats', () => {
    render(<DestinationCard destination={mockDestination} />);
    expect(screen.getByText('10 place(s) disponible(s)')).toBeInTheDocument();
  });

  it('renders view button for non-compact variants', () => {
    render(<DestinationCard destination={mockDestination} variant="default" />);
    expect(screen.getByRole('button', { name: /voir la fiche complète/i })).toBeInTheDocument();
  });

  it('does not render view button for compact variant', () => {
    render(<DestinationCard destination={mockDestination} variant="compact" />);
    expect(screen.queryByRole('button', { name: /voir la fiche complète/i })).not.toBeInTheDocument();
  });

  it('calls onClick when card is clicked', () => {
    const onClick = vi.fn();
    render(<DestinationCard destination={mockDestination} onClick={onClick} />);
    fireEvent.click(screen.getByText('Université de Test').closest('div')!);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('handles keyboard activation', () => {
    const onClick = vi.fn();
    render(<DestinationCard destination={mockDestination} onClick={onClick} />);
    const card = screen.getByText('Université de Test').closest('div')!;
    fireEvent.keyDown(card, { key: 'Enter' });
    expect(onClick).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(card, { key: ' ' });
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it('applies correct variant classes', () => {
    const { rerender } = render(<DestinationCard destination={mockDestination} variant="default" />);
    expect(screen.getByText('Université de Test').closest('div')!).toHaveClass('bg-[var(--color-surface)]');

    rerender(<DestinationCard destination={mockDestination} variant="outlined" />);
    expect(screen.getByText('Université de Test').closest('div')!).toHaveClass('border-2');
  });

  it('renders description in detailed variant', () => {
    render(<DestinationCard destination={mockDestination} variant="detailed" />);
    expect(screen.getByText("Une excellente université pour les études d'ingénieur.")).toBeInTheDocument();
  });

  it('hides description in default variant', () => {
    render(<DestinationCard destination={mockDestination} variant="default" />);
    expect(screen.queryByText("Une excellente université pour les études d'ingénieur.")).not.toBeInTheDocument();
  });

  it('handles missing optional fields', () => {
    const minimalDestination = {
      ...mockDestination,
      description: undefined,
      ranking: undefined,
      teachingLanguages: undefined,
      seats: undefined,
      costOfLiving: undefined,
      selectivityLabel: undefined as const,
    };
    render(<DestinationCard destination={minimalDestination} />);
    expect(screen.getByText('Université de Test')).toBeInTheDocument();
    expect(screen.queryByText('Sélective')).not.toBeInTheDocument();
  });
});

describe('DestinationCardList', () => {
  it('renders list of destinations', () => {
    render(
      <DestinationCardList
        destinations={[mockDestination, { ...mockDestination, id: '2', slug: 'univ-test-2', name: 'Autre Université' }]}
      />
    );
    expect(screen.getByText('Université de Test')).toBeInTheDocument();
    expect(screen.getByText('Autre Université')).toBeInTheDocument();
  });

  it('renders empty message when no destinations', () => {
    render(<DestinationCardList destinations={[]} />);
    expect(screen.getByText('Aucune destination ne correspond à vos critères.')).toBeInTheDocument();
  });

  it('renders custom empty message', () => {
    render(<DestinationCardList destinations={[]} emptyMessage="Pas de résultats" />);
    expect(screen.getByText('Pas de résultats')).toBeInTheDocument();
  });

  it('calls onDestinationClick with correct destination', () => {
    const onClick = vi.fn();
    render(
      <DestinationCardList
        destinations={[mockDestination]}
        onDestinationClick={onClick}
      />
    );
    fireEvent.click(screen.getByText('Université de Test').closest('div')!);
    expect(onClick).toHaveBeenCalledWith(mockDestination);
  });

  it('applies grid layout classes', () => {
    const { rerender } = render(
      <DestinationCardList destinations={[mockDestination]} variant="compact" />
    );
    expect(screen.getByText('Université de Test').parentElement!.parentElement!).toHaveClass('grid');

    rerender(
      <DestinationCardList destinations={[mockDestination]} variant="default" />
    );
    expect(screen.getByText('Université de Test').parentElement!.parentElement!).toHaveClass('grid');
  });

  it('has correct role and aria-label', () => {
    render(<DestinationCardList destinations={[mockDestination]} />);
    expect(screen.getByRole('list')).toHaveAttribute('aria-label', 'Liste des destinations');
  });
});
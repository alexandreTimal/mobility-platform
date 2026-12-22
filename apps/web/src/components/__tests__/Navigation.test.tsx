// @vitest-environment jsdom
import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Breadcrumbs, Navigation, Pagination } from '../Navigation';

describe('Navigation', () => {
  const mockItems = [
    { href: '/catalogue', label: 'Catalogue', icon: <span data-testid="cat-icon">📚</span> },
    { href: '/vœux', label: 'Mes vœux' },
    { href: '/resultats', label: 'Résultats' },
  ];

  it('renders brand link', () => {
    render(<Navigation items={mockItems} brand="Isthme" brandHref="/" />);
    expect(screen.getByRole('link', { name: /accueil/i })).toHaveAttribute('href', '/');
  });

  it('renders navigation items', () => {
    render(<Navigation items={mockItems} />);
    expect(screen.getByRole('link', { name: /catalogue/i })).toHaveAttribute('href', '/catalogue');
    expect(screen.getByRole('link', { name: /mes vœux/i })).toHaveAttribute('href', '/vœux');
    expect(screen.getByRole('link', { name: /résultats/i })).toHaveAttribute('href', '/resultats');
  });

  it('renders badge on items', () => {
    const itemsWithBadge = [...mockItems, { href: '/notifications', label: 'Notifications', badge: 3 }];
    render(<Navigation items={itemsWithBadge} />);
    expect(screen.getByText('3')).toBeInTheDocument();
  });

  it('renders user menu', () => {
    render(
      <Navigation
        items={mockItems}
        userMenu={
          <button type="button" data-testid="user-menu">
            Menu utilisateur
          </button>
        }
      />,
    );
    expect(screen.getByTestId('user-menu')).toBeInTheDocument();
  });

  it('shows mobile menu button on small screens', () => {
    render(<Navigation items={mockItems} />);
    const mobileButton = screen.getByRole('button', { name: /ouvrir le menu/i });
    expect(mobileButton).toBeInTheDocument();
  });

  it('toggles mobile menu', () => {
    render(<Navigation items={mockItems} />);
    const mobileButton = screen.getByRole('button', { name: /ouvrir le menu/i });
    expect(document.getElementById('mobile-menu')).not.toBeInTheDocument();

    fireEvent.click(mobileButton);
    const menu = document.getElementById('mobile-menu')!;
    expect(screen.getByRole('button', { name: /fermer le menu/i })).toBeInTheDocument();
    expect(within(menu).getByText('Catalogue')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /fermer le menu/i }));
    expect(document.getElementById('mobile-menu')).not.toBeInTheDocument();
  });

  it('closes mobile menu when item clicked', () => {
    render(<Navigation items={mockItems} />);
    fireEvent.click(screen.getByRole('button', { name: /ouvrir le menu/i }));
    const menu = document.getElementById('mobile-menu')!;
    fireEvent.click(within(menu).getByRole('link', { name: /catalogue/i }));
    expect(document.getElementById('mobile-menu')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /ouvrir le menu/i })).toBeInTheDocument();
  });
});

describe('Breadcrumbs', () => {
  it('renders breadcrumb items', () => {
    render(
      <Breadcrumbs
        items={[
          { label: 'Accueil', href: '/' },
          { label: 'Catalogue', href: '/catalogue' },
          { label: 'Université de Test' },
        ]}
      />,
    );
    expect(screen.getByRole('link', { name: /accueil/i })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: /catalogue/i })).toHaveAttribute('href', '/catalogue');
    expect(screen.getByText('Université de Test')).toHaveAttribute('aria-current', 'page');
  });

  it('renders with custom separator', () => {
    render(<Breadcrumbs items={[{ label: 'Accueil', href: '/' }, { label: 'Catalogue' }]} separator=">" />);
    expect(screen.getByText('>')).toBeInTheDocument();
  });

  it('has correct aria-label', () => {
    render(<Breadcrumbs items={[{ label: 'Accueil', href: '/' }]} />);
    expect(screen.getByRole('navigation')).toHaveAttribute('aria-label', "Fil d'Ariane");
  });
});

describe('Pagination', () => {
  it('renders nothing when totalPages <= 1', () => {
    render(<Pagination currentPage={1} totalPages={1} baseUrl="/catalogue" />);
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  });

  it('renders pagination controls', () => {
    render(<Pagination currentPage={1} totalPages={5} baseUrl="/catalogue" />);
    expect(screen.getByRole('navigation')).toHaveAttribute('aria-label', 'Pagination');
    expect(screen.getByRole('link', { name: /page 1/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /page 2/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /page 3/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /page 4/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /page 5/i })).toBeInTheDocument();
  });

  it('highlights current page', () => {
    render(<Pagination currentPage={3} totalPages={5} baseUrl="/catalogue" />);
    const currentPageLink = screen.getByRole('link', { name: /page 3/i });
    expect(currentPageLink).toHaveAttribute('aria-current', 'page');
    expect(currentPageLink).toHaveClass('bg-[var(--color-action)]');
  });

  it('disables previous button on first page', () => {
    render(<Pagination currentPage={1} totalPages={5} baseUrl="/catalogue" />);
    const prevButton = screen.getByRole('link', { name: /page précédente/i });
    expect(prevButton).toHaveAttribute('aria-disabled', 'true');
    expect(prevButton).toHaveAttribute('tabIndex', '-1');
  });

  it('disables next button on last page', () => {
    render(<Pagination currentPage={5} totalPages={5} baseUrl="/catalogue" />);
    const nextButton = screen.getByRole('link', { name: /page suivante/i });
    expect(nextButton).toHaveAttribute('aria-disabled', 'true');
    expect(nextButton).toHaveAttribute('tabIndex', '-1');
  });

  it('shows ellipsis when pages are truncated', () => {
    render(<Pagination currentPage={8} totalPages={20} baseUrl="/catalogue" maxVisible={5} />);
    expect(screen.getAllByText('…').length).toBeGreaterThan(0);
  });

  it('shows first and last page when truncated', () => {
    render(<Pagination currentPage={8} totalPages={20} baseUrl="/catalogue" maxVisible={5} />);
    expect(screen.getByRole('link', { name: 'Page 1' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Page 20' })).toBeInTheDocument();
  });

  it('generates correct href for pages', () => {
    render(<Pagination currentPage={3} totalPages={5} baseUrl="/catalogue" />);
    expect(screen.getByRole('link', { name: /page 1/i })).toHaveAttribute('href', '/catalogue?page=1');
    expect(screen.getByRole('link', { name: /page 2/i })).toHaveAttribute('href', '/catalogue?page=2');
    expect(screen.getByRole('link', { name: /page 3/i })).toHaveAttribute('href', '/catalogue?page=3');
  });
});

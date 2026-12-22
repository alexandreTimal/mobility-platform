// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { FilterBar, FilterDrawer, FilterGroup } from '../Filter';

const mockOptions = [
  { value: 'europe', label: 'Europe', count: 30 },
  { value: 'afrique', label: 'Afrique', count: 15 },
  { value: 'asie', label: 'Asie', count: 20 },
  { value: 'amerique-nord', label: 'Amérique du Nord', count: 10 },
  { value: 'amerique-sud', label: 'Amérique du Sud', count: 8 },
  { value: 'oceanie', label: 'Océanie', count: 5 },
];

describe('FilterGroup', () => {
  it('renders label and options as checkboxes by default', () => {
    render(<FilterGroup name="continent" label="Continent" options={mockOptions} onChange={vi.fn()} />);
    expect(screen.getByText('Continent')).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: /europe/i })).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: /afrique/i })).toBeInTheDocument();
  });

  it('renders as radio buttons when type is radio', () => {
    render(<FilterGroup name="continent" label="Continent" options={mockOptions} type="radio" onChange={vi.fn()} />);
    expect(screen.getByRole('radio', { name: /europe/i })).toBeInTheDocument();
    expect(screen.queryByRole('checkbox', { name: /europe/i })).not.toBeInTheDocument();
  });

  it('renders as select when type is select', () => {
    render(<FilterGroup name="continent" label="Continent" options={mockOptions} type="select" onChange={vi.fn()} />);
    expect(screen.getByRole('combobox', { name: /continent/i })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: /tous/i })).toBeInTheDocument();
  });

  it('calls onChange with selected values for checkboxes', () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <FilterGroup name="continent" label="Continent" options={mockOptions} onChange={onChange} value={[]} />,
    );
    fireEvent.click(screen.getByRole('checkbox', { name: /europe/i }));
    expect(onChange).toHaveBeenCalledWith(['europe']);

    rerender(
      <FilterGroup name="continent" label="Continent" options={mockOptions} onChange={onChange} value={['europe']} />,
    );
    fireEvent.click(screen.getByRole('checkbox', { name: /afrique/i }));
    expect(onChange).toHaveBeenCalledWith(['europe', 'afrique']);

    rerender(
      <FilterGroup
        name="continent"
        label="Continent"
        options={mockOptions}
        onChange={onChange}
        value={['europe', 'afrique']}
      />,
    );
    fireEvent.click(screen.getByRole('checkbox', { name: /europe/i }));
    expect(onChange).toHaveBeenCalledWith(['afrique']);
  });

  it('calls onChange with single value for radio', () => {
    const onChange = vi.fn();
    render(<FilterGroup name="continent" label="Continent" options={mockOptions} onChange={onChange} type="radio" />);
    fireEvent.click(screen.getByRole('radio', { name: /europe/i }));
    expect(onChange).toHaveBeenCalledWith(['europe']);
    fireEvent.click(screen.getByRole('radio', { name: /afrique/i }));
    expect(onChange).toHaveBeenCalledWith(['afrique']);
  });

  it('calls onChange with value for select', () => {
    const onChange = vi.fn();
    render(<FilterGroup name="continent" label="Continent" options={mockOptions} onChange={onChange} type="select" />);
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'europe' } });
    expect(onChange).toHaveBeenCalledWith(['europe']);
    fireEvent.change(screen.getByRole('combobox'), { target: { value: '' } });
    expect(onChange).toHaveBeenCalledWith([]);
  });

  it('shows selected count badge', () => {
    render(
      <FilterGroup
        name="continent"
        label="Continent"
        options={mockOptions}
        onChange={vi.fn()}
        value={['europe', 'afrique']}
      />,
    );
    expect(screen.getByText('2')).toBeInTheDocument();
  });

  it('toggles expanded state', () => {
    render(<FilterGroup name="continent" label="Continent" options={mockOptions} onChange={vi.fn()} />);
    const button = screen.getByRole('button', { name: /continent/i });
    expect(button).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('checkbox', { name: /europe/i })).not.toBeInTheDocument();
  });

  it('shows search input when searchable and many options', () => {
    render(<FilterGroup name="continent" label="Continent" options={mockOptions} onChange={vi.fn()} searchable />);
    expect(screen.getByPlaceholderText(/rechercher/i)).toBeInTheDocument();
  });

  it('filters options by search term', () => {
    render(<FilterGroup name="continent" label="Continent" options={mockOptions} onChange={vi.fn()} searchable />);
    fireEvent.change(screen.getByPlaceholderText(/rechercher/i), { target: { value: 'amérique' } });
    expect(screen.getByRole('checkbox', { name: /amérique du nord/i })).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: /amérique du sud/i })).toBeInTheDocument();
    expect(screen.queryByRole('checkbox', { name: /europe/i })).not.toBeInTheDocument();
  });

  it('shows no results message when search matches nothing', () => {
    render(<FilterGroup name="continent" label="Continent" options={mockOptions} onChange={vi.fn()} searchable />);
    fireEvent.change(screen.getByPlaceholderText(/rechercher/i), { target: { value: 'xyz' } });
    expect(screen.getByText(/aucun résultat pour « xyz »/i)).toBeInTheDocument();
  });

  it('shows option counts', () => {
    render(<FilterGroup name="continent" label="Continent" options={mockOptions} onChange={vi.fn()} />);
    expect(screen.getByText('(30)')).toBeInTheDocument();
    expect(screen.getByText('(15)')).toBeInTheDocument();
  });
});

describe('FilterBar', () => {
  it('renders children and clear button when hasActiveFilters', () => {
    const onClear = vi.fn();
    render(
      <FilterBar hasActiveFilters onClear={onClear}>
        <div data-testid="filters">Filtres</div>
      </FilterBar>,
    );
    expect(screen.getByTestId('filters')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /effacer les filtres/i })).toBeInTheDocument();
  });

  it('does not render clear button when no active filters', () => {
    render(
      <FilterBar hasActiveFilters={false} onClear={vi.fn()}>
        <div data-testid="filters">Filtres</div>
      </FilterBar>,
    );
    expect(screen.queryByRole('button', { name: /effacer les filtres/i })).not.toBeInTheDocument();
  });

  it('calls onClear when clear button clicked', () => {
    const onClear = vi.fn();
    render(
      <FilterBar hasActiveFilters onClear={onClear}>
        <div data-testid="filters">Filtres</div>
      </FilterBar>,
    );
    fireEvent.click(screen.getByRole('button', { name: /effacer les filtres/i }));
    expect(onClear).toHaveBeenCalledTimes(1);
  });
});

describe('FilterDrawer', () => {
  it('renders nothing when closed', () => {
    render(<FilterDrawer isOpen={false} onClose={vi.fn()} title="Filtres" />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('renders drawer when open', () => {
    render(<FilterDrawer isOpen={true} onClose={vi.fn()} title="Filtres" />);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByRole('heading', { name: /filtres/i })).toBeInTheDocument();
  });

  it('closes on overlay click', () => {
    const onClose = vi.fn();
    render(<FilterDrawer isOpen={true} onClose={onClose} title="Filtres" />);
    fireEvent.click(screen.getByRole('dialog').parentElement!);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('closes on close button click', () => {
    const onClose = vi.fn();
    render(<FilterDrawer isOpen={true} onClose={onClose} title="Filtres" />);
    fireEvent.click(screen.getByRole('button', { name: /fermer les filtres/i }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('renders children', () => {
    render(
      <FilterDrawer isOpen={true} onClose={vi.fn()} title="Filtres">
        <div data-testid="content">Contenu des filtres</div>
      </FilterDrawer>,
    );
    expect(screen.getByTestId('content')).toBeInTheDocument();
  });

  it('renders footer with close button', () => {
    render(<FilterDrawer isOpen={true} onClose={vi.fn()} title="Filtres" />);
    expect(screen.getByRole('button', { name: 'Fermer' })).toBeInTheDocument();
  });
});

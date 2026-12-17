import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../Card';

describe('Card', () => {
  it('renders with default variant', () => {
    render(<Card>Content</Card>);
    expect(screen.getByText('Content')).toBeInTheDocument();
    expect(screen.getByText('Content').parentElement).toHaveClass('bg-[var(--color-surface)]', 'border', 'border-[var(--color-bordure-subtile)]');
  });

  it('applies variant classes', () => {
    const { rerender } = render(<Card variant="default">Default</Card>);
    expect(screen.getByText('Default').parentElement).toHaveClass('bg-[var(--color-surface)]', 'border-[var(--color-bordure-subtile)]');

    rerender(<Card variant="outlined">Outlined</Card>);
    expect(screen.getByText('Outlined').parentElement).toHaveClass('bg-transparent', 'border-2', 'border-[var(--color-bordure)]');

    rerender(<Card variant="elevated">Elevated</Card>);
    expect(screen.getByText('Elevated').parentElement).toHaveClass('shadow-[var(--shadow-2)]');
  });

  it('applies padding classes', () => {
    const { rerender } = render(<Card padding="none">None</Card>);
    expect(screen.getByText('None').parentElement).not.toHaveClass('p-3', 'p-5', 'p-7');

    rerender(<Card padding="sm">Small</Card>);
    expect(screen.getByText('Small').parentElement).toHaveClass('p-3');

    rerender(<Card padding="md">Medium</Card>);
    expect(screen.getByText('Medium').parentElement).toHaveClass('p-5');

    rerender(<Card padding="lg">Large</Card>);
    expect(screen.getByText('Large').parentElement).toHaveClass('p-7');
  });

  it('handles interactive variant', () => {
    const handleClick = vi.fn();
    render(<Card interactive onClick={handleClick}>Interactive</Card>);
    const card = screen.getByText('Interactive').parentElement;
    expect(card).toHaveClass('cursor-pointer');
    expect(card).toHaveAttribute('tabIndex', '0');
    expect(card).toHaveAttribute('role', 'button');

    fireEvent.click(card);
    expect(handleClick).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(card, { key: 'Enter' });
    expect(handleClick).toHaveBeenCalledTimes(2);

    fireEvent.keyDown(card, { key: ' ' });
    expect(handleClick).toHaveBeenCalledTimes(3);
  });

  it('does not add interactive styles when not interactive', () => {
    render(<Card>Not interactive</Card>);
    const card = screen.getByText('Not interactive').parentElement;
    expect(card).not.toHaveClass('cursor-pointer');
    expect(card).not.toHaveAttribute('tabIndex');
    expect(card).not.toHaveAttribute('role');
  });

  it('forwards ref', () => {
    const ref = vi.fn();
    render(<Card ref={ref}>Ref test</Card>);
    expect(ref).toHaveBeenCalledWith(expect.any(HTMLDivElement));
  });
});

describe('CardHeader', () => {
  it('renders children', () => {
    render(<CardHeader>Header content</CardHeader>);
    expect(screen.getByText('Header content')).toBeInTheDocument();
    expect(screen.getByText('Header content').parentElement).toHaveClass('mb-4');
  });
});

describe('CardTitle', () => {
  it('renders as h3 by default', () => {
    render(<CardTitle>Title</CardTitle>);
    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('Title');
    expect(screen.getByRole('heading', { level: 3 })).toHaveClass('text-[var(--text-h3)]', 'font-semibold');
  });

  it('renders as specified heading level', () => {
    render(<CardTitle as="h2">H2 Title</CardTitle>);
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('H2 Title');
  });
});

describe('CardDescription', () => {
  it('renders as paragraph', () => {
    render(<CardDescription>Description</CardDescription>);
    expect(screen.getByText('Description')).toBeInTheDocument();
    expect(screen.getByText('Description').parentElement).toHaveClass('text-[var(--text-corps)]', 'text-[var(--color-texte-secondaire)]');
  });
});

describe('CardContent', () => {
  it('renders children', () => {
    render(<CardContent>Content</CardContent>);
    expect(screen.getByText('Content')).toBeInTheDocument();
  });
});

describe('CardFooter', () => {
  it('renders children with flex layout', () => {
    render(<CardFooter>Footer</CardFooter>);
    expect(screen.getByText('Footer')).toBeInTheDocument();
    expect(screen.getByText('Footer').parentElement).toHaveClass('mt-4', 'flex', 'items-center', 'gap-2');
  });
});
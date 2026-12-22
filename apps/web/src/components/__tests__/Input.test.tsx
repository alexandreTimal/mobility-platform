// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Input } from '../Input';

describe('Input', () => {
  it('renders label and input', () => {
    render(<Input label="Email" />);
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toHaveAttribute('type', 'text');
  });

  it('renders required indicator', () => {
    render(<Input label="Email" required />);
    expect(screen.getByText('*')).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeRequired();
  });

  it('shows error message', () => {
    render(<Input label="Email" error="Email invalide" />);
    const input = screen.getByLabelText(/email/i);
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Email invalide');
    expect(input).toHaveClass('border-[var(--color-erreur-bordure)]');
  });

  it('shows hint message', () => {
    render(<Input label="Email" hint="Votre email universitaire" />);
    expect(screen.getByText('Votre email universitaire')).toBeInTheDocument();
  });

  it('does not show hint when error is present', () => {
    render(<Input label="Email" error="Erreur" hint="Indice" />);
    expect(screen.queryByText('Indice')).not.toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('Erreur');
  });

  it('handles disabled state', () => {
    render(<Input label="Email" disabled />);
    expect(screen.getByLabelText(/email/i)).toBeDisabled();
    expect(screen.getByLabelText(/email/i)).toHaveClass('disabled:opacity-50', 'disabled:cursor-not-allowed');
  });

  it('handles readOnly state', () => {
    render(<Input label="Email" readOnly />);
    expect(screen.getByLabelText(/email/i)).toHaveAttribute('readonly');
    expect(screen.getByLabelText(/email/i)).toHaveClass('read-only:bg-[var(--color-surface-alt)]');
  });

  it('forwards ref', () => {
    const ref = vi.fn();
    render(<Input label="Email" ref={ref} />);
    expect(ref).toHaveBeenCalledWith(expect.any(HTMLInputElement));
  });

  it('applies custom className', () => {
    render(<Input label="Email" className="custom-class" />);
    expect(screen.getByLabelText(/email/i)).toHaveClass('custom-class');
  });

  it('generates unique IDs for error and hint', () => {
    render(<Input label="Email Address" error="Erreur" hint="Indice" />);
    const input = screen.getByLabelText(/email address/i);
    expect(input).toHaveAttribute('aria-describedby', expect.stringContaining('email-address-error'));
    expect(input).toHaveAttribute('aria-describedby', expect.stringContaining('email-address-hint'));
  });
});

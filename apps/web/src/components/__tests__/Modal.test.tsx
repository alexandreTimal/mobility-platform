import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Modal, AlertDialog } from '../Modal';

describe('Modal', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    document.body.style.overflow = '';
  });

  afterEach(() => {
    vi.useRealTimers();
    document.body.style.overflow = '';
  });

  it('renders nothing when closed', () => {
    render(<Modal isOpen={false} onClose={vi.fn()} title="Test" />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('renders modal when open', () => {
    render(<Modal isOpen={true} onClose={vi.fn()} title="Test" />);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'true');
  });

  it('renders title', () => {
    render(<Modal isOpen={true} onClose={vi.fn()} title="Mon titre" />);
    expect(screen.getByRole('heading', { name: /mon titre/i })).toBeInTheDocument();
  });

  it('renders description', () => {
    render(<Modal isOpen={true} onClose={vi.fn()} title="Test" description="Description du modal" />);
    expect(screen.getByText('Description du modal')).toBeInTheDocument();
  });

  it('renders children', () => {
    render(<Modal isOpen={true} onClose={vi.fn()} title="Test"><p>Contenu du modal</p></Modal>);
    expect(screen.getByText('Contenu du modal')).toBeInTheDocument();
  });

  it('closes on overlay click when enabled', () => {
    const onClose = vi.fn();
    render(<Modal isOpen={true} onClose={onClose} title="Test" closeOnOverlayClick={true} />);
    fireEvent.click(screen.getByRole('dialog').parentElement!);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('does not close on overlay click when disabled', () => {
    const onClose = vi.fn();
    render(<Modal isOpen={true} onClose={onClose} title="Test" closeOnOverlayClick={false} />);
    fireEvent.click(screen.getByRole('dialog').parentElement!);
    expect(onClose).not.toHaveBeenCalled();
  });

  it('closes on Escape key when enabled', () => {
    const onClose = vi.fn();
    render(<Modal isOpen={true} onClose={onClose} title="Test" closeOnEscape={true} />);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('does not close on Escape key when disabled', () => {
    const onClose = vi.fn();
    render(<Modal isOpen={true} onClose={onClose} title="Test" closeOnEscape={false} />);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).not.toHaveBeenCalled();
  });

  it('traps focus', () => {
    render(
      <Modal isOpen={true} onClose={vi.fn()} title="Test">
        <button>Btn 1</button>
        <button>Btn 2</button>
        <button>Btn 3</button>
      </Modal>
    );

    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(3);

    // Focus first button
    buttons[0].focus();
    expect(document.activeElement).toBe(buttons[0]);

    // Tab forward from last button should wrap to first
    buttons[2].focus();
    fireEvent.keyDown(buttons[2], { key: 'Tab' });
    expect(document.activeElement).toBe(buttons[0]);

    // Shift+Tab from first button should wrap to last
    buttons[0].focus();
    fireEvent.keyDown(buttons[0], { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(buttons[2]);
  });

  it('restores focus on close', () => {
    const triggerButton = document.createElement('button');
    triggerButton.textContent = 'Open Modal';
    document.body.appendChild(triggerButton);
    triggerButton.focus();

    render(<Modal isOpen={true} onClose={vi.fn()} title="Test" />);

    vi.advanceTimersByTime(100);

    const closeButton = screen.getByRole('button', { name: /fermer/i });
    fireEvent.click(closeButton);

    expect(document.activeElement).toBe(triggerButton);

    document.body.removeChild(triggerButton);
  });

  it('locks body scroll when open', () => {
    render(<Modal isOpen={true} onClose={vi.fn()} title="Test" />);
    expect(document.body.style.overflow).toBe('hidden');
  });

  it('unlocks body scroll when closed', () => {
    const { unmount } = render(<Modal isOpen={true} onClose={vi.fn()} title="Test" />);
    expect(document.body.style.overflow).toBe('hidden');
    unmount();
    expect(document.body.style.overflow).toBe('');
  });

  it('applies size classes', () => {
    const { rerender } = render(<Modal isOpen={true} onClose={vi.fn()} title="Test" size="sm" />);
    expect(screen.getByRole('dialog').parentElement).toHaveClass('max-w-sm');

    rerender(<Modal isOpen={true} onClose={vi.fn()} title="Test" size="lg" />);
    expect(screen.getByRole('dialog').parentElement).toHaveClass('max-w-lg');
  });
});

describe('AlertDialog', () => {
  it('renders with title and description', () => {
    render(
      <AlertDialog
        isOpen={true}
        onClose={vi.fn()}
        onConfirm={vi.fn()}
        title="Confirmer la suppression"
        description="Cette action est irréversible."
      />
    );
    expect(screen.getByRole('heading', { name: /confirmer la suppression/i })).toBeInTheDocument();
    expect(screen.getByText('Cette action est irréversible.')).toBeInTheDocument();
  });

  it('renders confirm and cancel buttons', () => {
    render(
      <AlertDialog
        isOpen={true}
        onClose={vi.fn()}
        onConfirm={vi.fn()}
        title="Test"
      />
    );
    expect(screen.getByRole('button', { name: /confirmer/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /annuler/i })).toBeInTheDocument();
  });

  it('calls onConfirm and onClose when confirm clicked', () => {
    const onConfirm = vi.fn();
    const onClose = vi.fn();
    render(
      <AlertDialog
        isOpen={true}
        onClose={onClose}
        onConfirm={onConfirm}
        title="Test"
      />
    );
    fireEvent.click(screen.getByRole('button', { name: /confirmer/i }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('calls onClose when cancel clicked', () => {
    const onConfirm = vi.fn();
    const onClose = vi.fn();
    render(
      <AlertDialog
        isOpen={true}
        onClose={onClose}
        onConfirm={onConfirm}
        title="Test"
      />
    );
    fireEvent.click(screen.getByRole('button', { name: /annuler/i }));
    expect(onConfirm).not.toHaveBeenCalled();
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('applies danger variant styles', () => {
    const { rerender } = render(
      <AlertDialog isOpen={true} onClose={vi.fn()} onConfirm={vi.fn()} title="Test" variant="primary" />
    );
    expect(screen.getByRole('button', { name: /confirmer/i })).toHaveClass('bg-[var(--color-action)]');

    rerender(
      <AlertDialog isOpen={true} onClose={vi.fn()} onConfirm={vi.fn()} title="Test" variant="danger" />
    );
    expect(screen.getByRole('button', { name: /confirmer/i })).toHaveClass('bg-[var(--color-erreur-texte)]');
  });

  it('does not close on overlay click', () => {
    const onClose = vi.fn();
    render(
      <AlertDialog isOpen={true} onClose={onClose} onConfirm={vi.fn()} title="Test" />
    );
    fireEvent.click(screen.getByRole('dialog').parentElement!);
    expect(onClose).not.toHaveBeenCalled();
  });

  it('does not close on Escape key', () => {
    const onClose = vi.fn();
    render(
      <AlertDialog isOpen={true} onClose={onClose} onConfirm={vi.fn()} title="Test" />
    );
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).not.toHaveBeenCalled();
  });
});
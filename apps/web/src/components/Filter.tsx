'use client';

import type { ChangeEvent, ReactNode } from 'react';
import { useRef, useState } from 'react';
import { Button } from './Button';
import { Input } from './Input';
import { Select, type SelectOption } from './Select';

export interface FilterOption {
  value: string;
  label: string;
  count?: number;
}

export interface FilterGroupProps {
  name: string;
  label: string;
  options: FilterOption[];
  type?: 'checkbox' | 'radio' | 'select';
  searchable?: boolean;
  onChange: (values: string[]) => void;
  value?: string[];
  className?: string;
}

export function FilterGroup({
  name,
  label,
  options,
  type = 'checkbox',
  searchable = false,
  onChange,
  value = [],
  className = '',
}: FilterGroupProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [expanded, setExpanded] = useState(true);

  const filteredOptions = options.filter((opt) => opt.label.toLowerCase().includes(searchTerm.toLowerCase()));

  const selectedValues = new Set(value);
  const handleChange = (optionValue: string, checked: boolean) => {
    const newValues = checked ? [...selectedValues, optionValue] : [...selectedValues].filter((v) => v !== optionValue);
    onChange(newValues);
  };

  if (type === 'select') {
    const selectOptions: SelectOption[] = options.map((opt) => ({
      value: opt.value,
      label: opt.label,
    }));

    return (
      <fieldset className={`border border-[var(--color-bordure-subtile)] rounded-lg p-4 ${className}`}>
        <legend className="text-sm font-medium text-[var(--color-texte)] mb-3">{label}</legend>
        <Select
          label={label}
          options={selectOptions}
          value={value[0] || ''}
          onChange={(e) => onChange(e.target.value ? [e.target.value] : [])}
          placeholder="Tous"
        />
      </fieldset>
    );
  }

  return (
    <fieldset className={`border border-[var(--color-bordure-subtile)] rounded-lg ${className}`}>
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="w-full p-4 flex items-center justify-between text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus)] focus-visible:ring-offset-2"
        aria-expanded={expanded}
      >
        <legend className="text-sm font-medium text-[var(--color-texte)] flex items-center gap-2">
          {label}
          {options.some((o) => selectedValues.has(o.value)) && (
            <span className="px-2 py-0.5 text-xs font-medium bg-[var(--color-action)] text-[var(--color-texte-sur-action)] rounded-full">
              {Array.from(selectedValues).filter((v) => options.some((o) => o.value === v)).length}
            </span>
          )}
        </legend>
        <svg
          className={`h-5 w-5 text-[var(--color-texte-secondaire)] transition-transform ${expanded ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {expanded && (
        <div className="p-4 border-t border-[var(--color-bordure-subtile)] space-y-2">
          {searchable && filteredOptions.length > 5 && (
            <Input
              label="Filtrer"
              placeholder="Rechercher..."
              value={searchTerm}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
              className="mb-2"
            />
          )}
          {filteredOptions.map((option) => (
            <label key={option.value} className="flex items-center gap-2 cursor-pointer">
              <input
                type={type === 'radio' ? 'radio' : 'checkbox'}
                name={name}
                value={option.value}
                checked={selectedValues.has(option.value)}
                onChange={(e) => handleChange(option.value, e.target.checked)}
                className="h-4 w-4 rounded border-[var(--color-bordure)] text-[var(--color-action)] focus-visible:ring-2 focus-visible:ring-[var(--color-focus)] focus-visible:ring-offset-2"
              />
              <span className="text-sm text-[var(--color-texte)] flex-1 truncate">{option.label}</span>
              {option.count !== undefined && (
                <span className="text-xs text-[var(--color-texte-desactive)] whitespace-nowrap">({option.count})</span>
              )}
            </label>
          ))}
          {filteredOptions.length === 0 && (
            <p className="text-sm text-[var(--color-texte-desactive)] text-center py-2">
              Aucun résultat pour « {searchTerm} »
            </p>
          )}
        </div>
      )}
    </fieldset>
  );
}

export interface FilterBarProps {
  children: ReactNode;
  onClear?: () => void;
  hasActiveFilters?: boolean;
  mobileTrigger?: ReactNode;
}

export function FilterBar({ children, onClear, hasActiveFilters, mobileTrigger }: FilterBarProps) {
  return (
    <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
      <div className="flex-1 flex flex-wrap gap-4">{children}</div>
      <div className="flex items-center gap-2 w-full md:w-auto">
        {mobileTrigger}
        {hasActiveFilters && onClear && (
          <Button variant="ghost" size="sm" onClick={onClear}>
            Effacer les filtres
          </Button>
        )}
      </div>
    </div>
  );
}

export interface FilterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children?: ReactNode;
}

export function FilterDrawer({ isOpen, onClose, title = 'Filtres', children }: FilterDrawerProps) {
  const drawerOverlayRef = useRef<HTMLDivElement>(null);
  if (!isOpen) return null;

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: overlay closes drawer on click
    // biome-ignore lint/a11y/useKeyWithClickEvents: overlay closes drawer on click
    <div
      ref={drawerOverlayRef}
      className="fixed inset-0 z-50 md:hidden bg-black/50 backdrop-blur-sm"
      role="presentation"
      onClick={(event) => {
        if (event.target === drawerOverlayRef.current) {
          onClose();
        }
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') onClose();
      }}
      tabIndex={-1}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="filter-drawer-title"
        className="absolute inset-y-0 right-0 z-10 w-full max-w-sm bg-[var(--color-surface)] shadow-[var(--shadow-3)] flex flex-col animate-in slide-in-from-right duration-300"
      >
        <header className="flex items-center justify-between p-4 border-b border-[var(--color-bordure-subtile)]">
          <h2 id="filter-drawer-title" className="text-[var(--text-h3)] font-semibold text-[var(--color-texte)]">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-md text-[var(--color-texte-secondaire)] hover:text-[var(--color-texte)] hover:bg-[var(--color-surface-alt)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus)]"
            aria-label="Fermer les filtres"
          >
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </header>
        <div className="flex-1 overflow-y-auto p-4">{children}</div>
        <footer className="p-4 border-t border-[var(--color-bordure-subtile)] flex gap-2">
          <Button variant="outline" fullWidth onClick={onClose}>
            Fermer
          </Button>
        </footer>
      </aside>
    </div>
  );
}

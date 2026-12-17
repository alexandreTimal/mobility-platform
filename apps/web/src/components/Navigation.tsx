import type { ReactNode } from 'react';
import Link from 'next/link';
import { useState } from 'react';
import { Button } from './Button';

export interface NavItem {
  href: string;
  label: string;
  icon?: ReactNode;
  badge?: string | number;
}

export interface NavigationProps {
  items: NavItem[];
  brand?: ReactNode;
  brandHref?: string;
  userMenu?: ReactNode;
}

export function Navigation({ items, brand, brandHref = '/', userMenu }: NavigationProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className="w-full bg-[var(--color-entete)]" aria-label="Navigation principale">
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-8">
            {brand && (
              <Link href={brandHref} className="flex items-center gap-2" aria-label="Accueil">
                {brand}
              </Link>
            )}
            <div className="hidden md:flex md:gap-6" role="navigation" aria-label="Menu principal">
              {items.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-sm font-medium text-[var(--color-texte-entete)] hover:text-[var(--color-accent)] transition-colors flex items-center gap-1.5"
                >
                  {item.icon}
                  {item.label}
                  {item.badge && (
                    <span className="ml-1.5 px-1.5 py-0.5 text-xs font-medium bg-[var(--color-accent-fond)] text-[var(--color-texte-sur-accent)] rounded-full">
                      {item.badge}
                    </span>
                  )}
                </Link>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-4">
            {userMenu}
            <Button
              variant="ghost"
              size="sm"
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu"
              aria-label={mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            >
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                {mobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </Button>
          </div>
        </div>
      </div>
      {mobileMenuOpen && (
        <div id="mobile-menu" className="md:hidden py-4 border-t border-[var(--color-bordure-subtile)] animate-in slide-in-from-top-2 duration-200">
          <div className="flex flex-col gap-2">
            {items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="px-2 py-2 text-base font-medium text-[var(--color-texte-entete)] hover:text-[var(--color-accent)] hover:bg-[var(--color-surface)] rounded-md transition-colors"
                onClick={() => setMobileMenuOpen(false)}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  separator?: ReactNode;
}

export function Breadcrumbs({ items, separator = '/' }: BreadcrumbsProps) {
  return (
    <nav aria-label="Fil d'Ariane" className="flex items-center gap-1.5 text-sm">
      <ol className="flex items-center gap-1.5 flex-wrap" role="list">
        {items.map((item, index) => (
          <li key={item.href || item.label} className="flex items-center gap-1.5">
            {index > 0 && (
              <span className="text-[var(--color-texte-desactive)]" aria-hidden="true">
                {separator}
              </span>
            )}
            {item.href ? (
              <Link
                href={item.href}
                className="text-[var(--color-texte-secondaire)] hover:text-[var(--color-action)] transition-colors"
              >
                {item.label}
              </Link>
            ) : (
              <span className="text-[var(--color-texte)] font-medium" aria-current="page">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  baseUrl: string;
  maxVisible?: number;
  ariaLabel?: string;
}

export function Pagination({ currentPage, totalPages, baseUrl, maxVisible = 5, ariaLabel = 'Pagination' }: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  const halfVisible = Math.floor(maxVisible / 2);
  let startPage = Math.max(1, currentPage - halfVisible);
  let endPage = Math.min(totalPages, startPage + maxVisible - 1);

  if (endPage - startPage + 1 < maxVisible) {
    startPage = Math.max(1, endPage - maxVisible + 1);
  }

  const visiblePages = pages.slice(startPage - 1, endPage);

  return (
    <nav aria-label={ariaLabel} className="flex items-center gap-2">
      <Link
        href={`${baseUrl}?page=${currentPage - 1}`}
        className="px-3 py-1.5 text-sm font-medium text-[var(--color-texte)] bg-[var(--color-surface)] border border-[var(--color-bordure)] rounded-md hover:bg-[var(--color-surface-alt)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        aria-label="Page précédente"
        aria-disabled={currentPage === 1}
        tabIndex={currentPage === 1 ? -1 : undefined}
      >
        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
      </Link>
      {startPage > 1 && (
        <>
          <Link
            href={`${baseUrl}?page=1`}
            className="px-3 py-1.5 text-sm font-medium text-[var(--color-texte)] bg-[var(--color-surface)] border border-[var(--color-bordure)] rounded-md hover:bg-[var(--color-surface-alt)] transition-colors"
            aria-label="Page 1"
          >
            1
          </Link>
          {startPage > 2 && (
            <span className="px-2 text-[var(--color-texte-desactive)]" aria-hidden="true">
              …
            </span>
          )}
        </>
      )}
      {visiblePages.map((page) => (
        <Link
          key={page}
          href={`${baseUrl}?page=${page}`}
          className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
            page === currentPage
              ? 'bg-[var(--color-action)] text-[var(--color-texte-sur-action)]'
              : 'text-[var(--color-texte)] bg-[var(--color-surface)] border border-[var(--color-bordure)] hover:bg-[var(--color-surface-alt)]'
          }`}
          aria-label={`Page ${page}`}
          aria-current={page === currentPage ? 'page' : undefined}
        >
          {page}
        </Link>
      ))}
      {endPage < totalPages && (
        <>
          {endPage < totalPages - 1 && (
            <span className="px-2 text-[var(--color-texte-desactive)]" aria-hidden="true">
              …
            </span>
          )}
          <Link
            href={`${baseUrl}?page=${totalPages}`}
            className="px-3 py-1.5 text-sm font-medium text-[var(--color-texte)] bg-[var(--color-surface)] border border-[var(--color-bordure)] rounded-md hover:bg-[var(--color-surface-alt)] transition-colors"
            aria-label={`Page ${totalPages}`}
          >
            {totalPages}
          </Link>
        </>
      )}
      <Link
        href={`${baseUrl}?page=${currentPage + 1}`}
        className="px-3 py-1.5 text-sm font-medium text-[var(--color-texte)] bg-[var(--color-surface)] border border-[var(--color-bordure)] rounded-md hover:bg-[var(--color-surface-alt)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        aria-label="Page suivante"
        aria-disabled={currentPage === totalPages}
        tabIndex={currentPage === totalPages ? -1 : undefined}
      >
        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </Link>
    </nav>
  );
}
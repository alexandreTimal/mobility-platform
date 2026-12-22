import Link from 'next/link';
import { Button } from './Button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './Card';

export interface DestinationData {
  id: string;
  slug: string;
  name: string;
  city: string;
  country: string;
  countryCode: string;
  continent: string;
  website: string;
  engineeringPrograms: string;
  description?: string;
  ranking?: { the2027?: number; qs2027?: number; shanghai2027?: number };
  teachingLanguages?: string[];
  seats?: number;
  minGpa?: number;
  minEnglishLevel?: string;
  tuitionFeesEur?: number;
  costOfLiving?: {
    total_monthly_eur: number;
    housing_eur: number;
    food_eur: number;
    transport_eur: number;
  };
  photos?: string[];
  selectivityLabel?: 'accessible' | 'selective' | 'tres_selective';
}

export interface DestinationCardProps {
  destination: DestinationData;
  variant?: 'default' | 'compact' | 'detailed';
  showRanking?: boolean;
  showCostOfLiving?: boolean;
  showSelectivity?: boolean;
  onClick?: () => void;
  className?: string;
}

const continentColors: Record<string, string> = {
  europe: 'var(--color-continent-europe)',
  afrique: 'var(--color-continent-afrique)',
  oceanie: 'var(--color-continent-oceanie)',
  asie: 'var(--color-continent-asie)',
  'amerique-nord': 'var(--color-continent-amerique-nord)',
  'amerique-sud': 'var(--color-continent-amerique-sud)',
};

const selectivityStyles: Record<string, { bg: string; text: string; label: string }> = {
  accessible: {
    bg: 'var(--color-selectivite-accessible)',
    text: 'var(--color-selectivite-accessible-texte)',
    label: 'Accessible',
  },
  selective: {
    bg: 'var(--color-selectivite-selective)',
    text: 'var(--color-selectivite-selective-texte)',
    label: 'Sélective',
  },
  tres_selective: {
    bg: 'var(--color-selectivite-tres-selective)',
    text: 'var(--color-selectivite-tres-selective-texte)',
    label: 'Très sélective',
  },
};

export function DestinationCard({
  destination,
  variant = 'default',
  showRanking = true,
  showCostOfLiving = true,
  showSelectivity = true,
  onClick,
  className = '',
}: DestinationCardProps) {
  const continentColor = continentColors[destination.continent] || 'var(--color-action)';
  const isInteractive = variant !== 'compact' && Boolean(onClick || destination.slug);

  const cardContent = (
    <Card
      variant={variant === 'compact' ? 'outlined' : 'default'}
      padding={variant === 'compact' ? 'sm' : 'md'}
      interactive={isInteractive}
      onClick={onClick}
      tabIndex={isInteractive ? 0 : undefined}
      role={isInteractive ? 'button' : undefined}
      aria-label={isInteractive ? `Voir la fiche de ${destination.name}` : undefined}
      className={className}
    >
      <div className="flex gap-4">
        <div className="flex-shrink-0 w-20 h-20 rounded-lg bg-[var(--color-surface-alt)] flex items-center justify-center overflow-hidden">
          <div
            className="w-full h-full flex items-center justify-center text-white font-bold text-2xl"
            style={{ backgroundColor: continentColor }}
            aria-hidden="true"
          >
            {destination.countryCode?.slice(0, 2).toUpperCase() || '??'}
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <CardHeader>
            <div className="flex items-start justify-between gap-2">
              <div>
                <CardTitle as="h3" className="truncate">
                  {destination.name}
                </CardTitle>
                <CardDescription className="truncate">
                  {destination.city}, {destination.country}
                </CardDescription>
              </div>
              {showSelectivity && destination.selectivityLabel && (
                <span
                  className="flex-shrink-0 px-2 py-1 text-xs font-medium rounded-full"
                  style={{
                    backgroundColor: selectivityStyles[destination.selectivityLabel]?.bg,
                    color: selectivityStyles[destination.selectivityLabel]?.text,
                  }}
                >
                  {selectivityStyles[destination.selectivityLabel]?.label}
                </span>
              )}
            </div>
          </CardHeader>

          <CardContent className="space-y-3">
            <div className="flex flex-wrap gap-2 text-sm text-[var(--color-texte-secondaire)]">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: continentColor }} aria-hidden="true" />
                {destination.continent}
              </span>
              {destination.teachingLanguages && destination.teachingLanguages.length > 0 && (
                <span className="flex items-center gap-1">
                  <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                    />
                  </svg>
                  {destination.teachingLanguages.slice(0, 2).map((language, index) => (
                    <span key={language}>
                      {language}
                      {index < 1 && <span>, </span>}
                    </span>
                  ))}
                  {destination.teachingLanguages.length > 2 && (
                    <span> +{destination.teachingLanguages.length - 2}</span>
                  )}
                </span>
              )}
            </div>

            {variant === 'detailed' && destination.description && (
              <p className="text-[var(--text-corps)] text-[var(--color-texte-secondaire)] line-clamp-3">
                {destination.description}
              </p>
            )}

            {showRanking && destination.ranking && (
              <div className="flex flex-wrap gap-2">
                {destination.ranking.the2027 && (
                  <span className="px-2 py-1 text-xs bg-[var(--color-surface-alt)] rounded border border-[var(--color-bordure-subtile)]">
                    THE 2027: #{destination.ranking.the2027}
                  </span>
                )}
                {destination.ranking.qs2027 && (
                  <span className="px-2 py-1 text-xs bg-[var(--color-surface-alt)] rounded border border-[var(--color-bordure-subtile)]">
                    QS 2027: #{destination.ranking.qs2027}
                  </span>
                )}
                {destination.ranking.shanghai2027 && (
                  <span className="px-2 py-1 text-xs bg-[var(--color-surface-alt)] rounded border border-[var(--color-bordure-subtile)]">
                    Shanghai 2027: #{destination.ranking.shanghai2027}
                  </span>
                )}
              </div>
            )}

            {showCostOfLiving && destination.costOfLiving && (
              <div className="flex items-center gap-2 text-sm">
                <svg
                  className="h-4 w-4 text-[var(--color-texte-desactive)]"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <span className="font-medium text-[var(--color-texte)]">
                  {destination.costOfLiving.total_monthly_eur.toLocaleString('fr-FR')} €/mois
                </span>
                <span className="text-[var(--color-texte-desactive)]">
                  (logement: {destination.costOfLiving.housing_eur} €, repas: {destination.costOfLiving.food_eur} €,
                  transport: {destination.costOfLiving.transport_eur} €)
                </span>
              </div>
            )}

            {destination.seats && (
              <div className="flex items-center gap-2 text-sm">
                <svg
                  className="h-4 w-4 text-[var(--color-texte-desactive)]"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                  />
                </svg>
                <span>{destination.seats} place(s) disponible(s)</span>
              </div>
            )}
          </CardContent>

          {variant !== 'compact' && (
            <CardFooter>
              <Link
                href={`/catalogue/${destination.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  onClick?.();
                }}
                className="w-full"
              >
                <Button variant="outline" fullWidth size="sm">
                  Voir la fiche complète
                </Button>
              </Link>
            </CardFooter>
          )}
        </div>
      </div>
    </Card>
  );

  if (onClick && variant !== 'compact') {
    return <article className="group">{cardContent}</article>;
  }

  return cardContent;
}

export interface DestinationCardListProps {
  destinations: DestinationData[];
  variant?: 'default' | 'compact' | 'detailed';
  showRanking?: boolean;
  showCostOfLiving?: boolean;
  showSelectivity?: boolean;
  onDestinationClick?: (destination: DestinationData) => void;
  className?: string;
  emptyMessage?: string;
}

export function DestinationCardList({
  destinations,
  variant = 'default',
  showRanking = true,
  showCostOfLiving = true,
  showSelectivity = true,
  onDestinationClick,
  className = '',
  emptyMessage = 'Aucune destination ne correspond à vos critères.',
}: DestinationCardListProps) {
  if (destinations.length === 0) {
    return (
      <div className="text-center py-12" role="status">
        <svg
          className="mx-auto h-12 w-12 text-[var(--color-texte-desactive)]"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
          />
        </svg>
        <p className="mt-4 text-[var(--text-corps)] text-[var(--color-texte-secondaire)]">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <ul
      className={`grid gap-4 list-none p-0 ${className}`}
      aria-label="Liste des destinations"
      style={{
        gridTemplateColumns:
          variant === 'compact' ? 'repeat(auto-fill, minmax(280px, 1fr))' : 'repeat(auto-fill, minmax(320px, 1fr))',
      }}
    >
      {destinations.map((destination) => (
        <li key={destination.id || destination.slug}>
          <DestinationCard
            destination={destination}
            variant={variant}
            showRanking={showRanking}
            showCostOfLiving={showCostOfLiving}
            showSelectivity={showSelectivity}
            onClick={() => onDestinationClick?.(destination)}
          />
        </li>
      ))}
    </ul>
  );
}

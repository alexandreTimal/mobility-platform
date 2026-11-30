// Destinations : les 100 universités partenaires (identité réelle et sourcée, partenariat fictif).
// Écrites uniquement par le seed, depuis data/ (AD-9, AD-10).
import { sql } from 'drizzle-orm';
import { check, doublePrecision, integer, jsonb, numeric, pgEnum, pgTable, text } from 'drizzle-orm/pg-core';
import { CONTINENTS, type Continent, type Destination } from '../destinations';
import { id, timestamps } from './columns';

export const continentEnum = pgEnum('continent', CONTINENTS as [Continent, ...Continent[]]);
/** Niveaux CECRL retenus pour le niveau d'anglais minimal d'une destination. */
export const cefrLevelEnum = pgEnum('cefr_level', ['A2', 'B1', 'B2', 'C1', 'C2']);
/** Période de l'échange : premier semestre, second semestre ou année complète. */
export const exchangePeriodEnum = pgEnum('exchange_period', ['S1', 'S2', 'year']);

export type DestinationRanking = Destination['ranking'];
export type DestinationSources = Destination['sources'];

/** Coût de la vie mensuel estimé, en euros, avec sa source (rempli par #12 via data/). */
export interface CostOfLiving {
  readonly housing_eur: number;
  readonly food_eur: number;
  readonly transport_eur: number;
  readonly total_monthly_eur: number;
  readonly source: string;
}

export const destinations = pgTable(
  'destinations',
  {
    id: id(),
    /** Identifiant stable issu de data/ (`id` du fichier) : immuable, sert au tri (AD-15). */
    slug: text().notNull().unique('destinations_slug_unique'),
    // Identité (réelle, data/raw)
    name: text().notNull(),
    nameLocal: text(),
    city: text().notNull(),
    country: text().notNull(),
    countryCode: text().notNull(),
    continent: continentEnum().notNull(),
    latitude: doublePrecision().notNull(),
    longitude: doublePrecision().notNull(),
    wikidataId: text().notNull().unique('destinations_wikidata_id_unique'),
    website: text().notNull(),
    ranking: jsonb().$type<DestinationRanking>().notNull(),
    engineeringPrograms: text().notNull(),
    sources: jsonb().$type<DestinationSources>().notNull(),
    notes: text(),
    // Fiche (#12) : null jusqu'à ce que data/ les fournisse.
    // Conditions d'accès (fictives, cohérentes avec la sélectivité)
    seats: integer(),
    minGpa: numeric({ precision: 3, scale: 2, mode: 'number' }),
    minEnglishLevel: cefrLevelEnum(),
    // Infos pratiques (fictives)
    teachingLanguages: text().array(),
    durationMonths: integer(),
    period: exchangePeriodEnum(),
    tuitionFeesEur: integer(),
    // Contenu réel sourcé
    description: text(),
    costOfLiving: jsonb().$type<CostOfLiving>(),
    ...timestamps(),
  },
  (t) => [
    check('destinations_country_code_format', sql`${t.countryCode} ~ '^[A-Z]{2}$'`),
    check('destinations_latitude_range', sql`${t.latitude} between -90 and 90`),
    check('destinations_longitude_range', sql`${t.longitude} between -180 and 180`),
    check('destinations_seats_positive', sql`${t.seats} > 0`),
    check('destinations_min_gpa_range', sql`${t.minGpa} between 0 and 4`),
    check('destinations_duration_months_positive', sql`${t.durationMonths} > 0`),
    check('destinations_tuition_fees_eur_non_negative', sql`${t.tuitionFeesEur} >= 0`),
  ],
).enableRLS();

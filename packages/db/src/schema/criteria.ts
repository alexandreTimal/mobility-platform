// Catalogue des critères utilisables par les configurations du moteur (AD-8).
// Un critère « column » lit une colonne de `students` ; un critère « attribute » lit
// `students.attributes[key]`. Ajouter un critère = ajouter une ligne, sans code.
import { boolean, pgEnum, pgTable, text } from 'drizzle-orm/pg-core';
import { id, timestamps } from './columns';

export const criterionSourceEnum = pgEnum('criterion_source', ['column', 'attribute']);

export const criteria = pgTable('criteria', {
  id: id(),
  /** Clé stable : nom de la colonne de `students` (source `column`) ou clé dans `attributes`. */
  key: text().notNull().unique('criteria_key_unique'),
  label: text().notNull(),
  description: text(),
  source: criterionSourceEnum().notNull(),
  /** Critère du sujet, écrit par le seed et non modifiable par l'API (appliqué dans #21). */
  isSystem: boolean().notNull().default(false),
  ...timestamps(),
}).enableRLS();

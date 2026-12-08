// Étudiants fictifs (générés par packages/generator) et leurs vœux ordonnés.
// Étudiants et vœux initiaux : écrits par le seed ; vœux ensuite : par l'étudiant via l'API (AD-9).
import { sql } from 'drizzle-orm';
import {
  check,
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  smallint,
  text,
  unique,
  uuid,
} from 'drizzle-orm/pg-core';
import { id, timestamps } from './columns';
import { destinations } from './destinations';

export const englishTestEnum = pgEnum('english_test', ['TOEIC', 'IELTS']);

/** Nombre maximal de vœux par étudiant. */
export const MAX_WISHES = 5;

/** Valeurs des critères ajoutés par l'administrateur (`criteria.source = 'attribute'`), indexées par clé. */
export type StudentAttributes = Record<string, unknown>;

export const students = pgTable(
  'students',
  {
    id: id(),
    /** Identifiant du générateur (`etu-0001`) : immuable, sert au tri (AD-15). */
    externalId: text().notNull().unique('students_external_id_unique'),
    firstName: text().notNull(),
    lastName: text().notNull(),
    email: text().notNull().unique('students_email_unique'),
    gpa: numeric({ precision: 3, scale: 2, mode: 'number' }).notNull(),
    englishTest: englishTestEnum().notNull(),
    /** Score brut : TOEIC (entier, 10 à 990) ou IELTS (0 à 9, par pas de 0,5). */
    englishScore: numeric({ precision: 4, scale: 1, mode: 'number' }).notNull(),
    associativeScore: integer().notNull(),
    attributes: jsonb().$type<StudentAttributes>().notNull().default({}),
    /** Version de la liste de vœux (en-tête If-Match de l'API) : 1 au seed, incrémentée par l'API. */
    wishesVersion: integer().notNull().default(1),
    ...timestamps(),
  },
  (t) => [
    check('students_gpa_range', sql`${t.gpa} between 0 and 4`),
    check(
      'students_english_score_range',
      sql`(${t.englishTest} = 'TOEIC' and ${t.englishScore} between 10 and 990 and ${t.englishScore} = trunc(${t.englishScore}))
        or (${t.englishTest} = 'IELTS' and ${t.englishScore} between 0 and 9 and ${t.englishScore} * 2 = trunc(${t.englishScore} * 2))`,
    ),
    check('students_associative_score_range', sql`${t.associativeScore} between 0 and 100`),
    check('students_attributes_object', sql`jsonb_typeof(${t.attributes}) = 'object'`),
    check('students_wishes_version_positive', sql`${t.wishesVersion} >= 1`),
  ],
).enableRLS();

export const wishes = pgTable(
  'wishes',
  {
    id: id(),
    studentId: uuid()
      .notNull()
      .references(() => students.id, { onDelete: 'cascade' }),
    destinationId: uuid()
      .notNull()
      .references(() => destinations.id, { onDelete: 'restrict' }),
    /** Rang du vœu, de 1 (préféré) à 5. La contiguïté (1, 2, 3… sans trou) est vérifiée par l'API (#14). */
    rank: smallint().notNull(),
    ...timestamps(),
  },
  (t) => [
    unique('wishes_student_rank_unique').on(t.studentId, t.rank),
    unique('wishes_student_destination_unique').on(t.studentId, t.destinationId),
    check('wishes_rank_range', sql`${t.rank} between 1 and ${sql.raw(String(MAX_WISHES))}`),
    index('wishes_destination_id_idx').on(t.destinationId),
  ],
).enableRLS();

// Colonnes communes à toutes les tables : identifiant uuid généré par Postgres,
// dates de création et de dernière modification en timestamptz (UTC).
import { timestamp, uuid } from 'drizzle-orm/pg-core';

export const id = () => uuid().primaryKey().defaultRandom();

export const timestamps = () => ({
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  /** Mis à jour par Drizzle à chaque `update` ; le seed le renseigne lui-même lors d'un upsert. */
  updatedAt: timestamp({ withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

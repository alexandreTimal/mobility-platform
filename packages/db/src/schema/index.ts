// Schéma Drizzle de la base (modèle documenté dans docs/technique/modele-donnees.md).
// Ne jamais réexporter `authUsers` (drizzle-orm/supabase) : voir profiles.ts.
export * from './campaigns';
export * from './criteria';
export * from './destinations';
export * from './profiles';
export * from './students';

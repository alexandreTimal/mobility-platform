// Commande `pnpm db:seed` : charge les données de démo. La logique d'écriture et ses règles
// sont dans seed-run.ts (runSeed), testée par seed-run.int.test.ts. Les comptes de démo
// (seed-accounts.ts) demandent la stack Supabase : sans ses variables, l'étape est sautée.
import { createAuthAdmin, readSupabaseAdminEnv } from './auth-admin';
import { closeDb, getDb } from './client';
import { loadRootEnvFile } from './env';
import { seedDemoAccounts } from './seed-accounts';
import { runSeed } from './seed-run';

async function main(): Promise<void> {
  loadRootEnvFile();
  const db = getDb();
  const summary = await runSeed(db);
  console.log(
    `✓ Seed : ${summary.destinations} destinations, ${summary.students} étudiants, ` +
      `${summary.insertedWishes} vœux initiaux insérés, ${summary.criteria} critères système, ` +
      `campagne ${summary.campaignCreated ? 'créée (draft)' : 'déjà présente (inchangée)'}.`,
  );

  const adminEnv = readSupabaseAdminEnv(process.env);
  if (adminEnv === null) {
    console.warn('⚠ Comptes de démo ignorés : NEXT_PUBLIC_SUPABASE_URL ou SUPABASE_SECRET_KEY absente.');
    return;
  }
  const accounts = await seedDemoAccounts(db, createAuthAdmin(adminEnv));
  console.log(
    `✓ Comptes de démo : ${accounts.createdUsers} compte(s) créé(s), ` +
      `${accounts.createdProfiles} profil(s) inséré(s) (déjà présents sinon).`,
  );
}

main()
  .catch((error: unknown) => {
    // Une erreur de requête Drizzle contient toute la requête et ses paramètres : on affiche
    // seulement la cause renvoyée par Postgres.
    const cause = error instanceof Error && error.cause instanceof Error ? error.cause : error;
    console.error('✗ Échec du seed :', cause instanceof Error ? cause.message : cause);
    process.exitCode = 1;
  })
  .finally(closeDb);

// Commande `pnpm db:seed` : charge les données de démo. La logique d'écriture et ses règles
// sont dans seed-run.ts (runSeed), testée par seed-run.int.test.ts.
import { closeDb, getDb } from './client';
import { loadRootEnvFile } from './env';
import { runSeed } from './seed-run';

async function main(): Promise<void> {
  loadRootEnvFile();
  const summary = await runSeed(getDb());
  console.log(
    `✓ Seed : ${summary.destinations} destinations, ${summary.students} étudiants, ` +
      `${summary.insertedWishes} vœux initiaux insérés, ${summary.criteria} critères système, ` +
      `campagne ${summary.campaignCreated ? 'créée (draft)' : 'déjà présente (inchangée)'}.`,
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

// Ping de la base (AD-12) : une vraie lecture SQL, lancée deux fois par semaine par
// le workflow « Maintien des bases Supabase », pour que les projets Supabase gratuits
// (preview et prod) ne soient pas mis en pause après 7 jours sans activité.
// La Data API étant désactivée, l'activité doit passer par Postgres.
import { count } from 'drizzle-orm';
import { closeDb, getDb } from './client';
import { loadRootEnvFile } from './env';
import { destinations } from './schema';

async function main(): Promise<void> {
  loadRootEnvFile();
  try {
    const [row] = await getDb().select({ total: count() }).from(destinations);
    console.log(`✓ Base joignable (${row?.total ?? 0} destinations).`);
  } finally {
    await closeDb();
  }
}

main().catch((error: unknown) => {
  console.error('✗ Échec du ping de la base :', error instanceof Error ? error.message : error);
  process.exitCode = 1;
});

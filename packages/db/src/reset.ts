// Réinitialisation de la base preview (AD-12) : efface le schéma applicatif avant
// `pnpm db:migrate` et `pnpm db:seed`, pour que chaque déploiement de preview reparte
// d'une base propre, quelles que soient les migrations des PR précédentes.
// Refuse de tourner sans DB_RESET_ALLOWED=preview (voir reset-guard.ts).
import postgres from 'postgres';
import { loadRootEnvFile, parseMigrationsUrl } from './env';
import { assertResetAllowed, RESET_SQL } from './reset-guard';

async function main(): Promise<void> {
  assertResetAllowed(process.env);
  loadRootEnvFile();
  const client = postgres(parseMigrationsUrl(process.env), { max: 1, onnotice: () => {} });
  try {
    await client.unsafe(RESET_SQL);
    console.log('✓ Base réinitialisée (schémas public et drizzle vidés).');
  } finally {
    await client.end();
  }
}

main().catch((error: unknown) => {
  console.error('✗ Échec de la réinitialisation :', error instanceof Error ? error.message : error);
  process.exitCode = 1;
});

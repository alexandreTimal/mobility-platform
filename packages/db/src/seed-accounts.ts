// Comptes de démo (AD-5, AD-9) : créés par le seed, seuls comptes de la plateforme
// (l'inscription publique est désactivée : `enable_signup: false` dans supabase/config.jsonc).
// Un administrateur et les premiers étudiants de la cohorte (tri stable par external_id).
// Idempotent : un compte ou un profil déjà présent n'est ni dupliqué ni modifié.
import { asc } from 'drizzle-orm';
import { profiles, students } from './schema';
import type { SeedExecutor } from './seed-run';

/**
 * Mots de passe de démonstration : données fictives, volontairement publics
 * (politique locale : 8 caractères minimum, lettres et chiffres).
 */
export const DEMO_ADMIN_EMAIL = 'admin@isthme.example';
export const DEMO_PASSWORD = 'isthme-demo-2027';

/** Nombre de comptes étudiants de démo. */
export const DEMO_STUDENT_COUNT = 2;

/**
 * Sous-ensemble de l'API d'administration de Supabase Auth utilisé par le seed.
 * Injecté pour rester testable sans GoTrue (voir seed-accounts.int.test.ts).
 */
export interface AuthAdmin {
  /** Identifiant du compte portant cet e-mail, ou null s'il n'existe pas. */
  findUserIdByEmail(email: string): Promise<string | null>;
  /** Crée un compte confirmé avec ce mot de passe et renvoie son identifiant. */
  createUser(email: string, password: string): Promise<string>;
}

export interface DemoAccountsSummary {
  /** Comptes Auth créés (0 si tous existaient déjà). */
  createdUsers: number;
  /** Profils insérés (0 si tous existaient déjà). */
  createdProfiles: number;
}

async function ensureAccount(
  db: SeedExecutor,
  auth: AuthAdmin,
  email: string,
  role: 'student' | 'admin',
  studentId: string | null,
  summary: DemoAccountsSummary,
): Promise<void> {
  let userId = await auth.findUserIdByEmail(email);
  if (userId === null) {
    userId = await auth.createUser(email, DEMO_PASSWORD);
    summary.createdUsers += 1;
  }
  const inserted = await db
    .insert(profiles)
    .values({ id: userId, role, studentId })
    .onConflictDoNothing({ target: profiles.id })
    .returning({ id: profiles.id });
  summary.createdProfiles += inserted.length;
}

/**
 * Crée (si besoin) le compte administrateur et les comptes des premiers étudiants,
 * puis leurs profils. Les étudiants doivent déjà être en base (runSeed d'abord).
 */
export async function seedDemoAccounts(db: SeedExecutor, auth: AuthAdmin): Promise<DemoAccountsSummary> {
  const summary: DemoAccountsSummary = { createdUsers: 0, createdProfiles: 0 };

  await ensureAccount(db, auth, DEMO_ADMIN_EMAIL, 'admin', null, summary);

  const demoStudents = await db
    .select({ id: students.id, email: students.email })
    .from(students)
    .orderBy(asc(students.externalId))
    .limit(DEMO_STUDENT_COUNT);
  for (const student of demoStudents) {
    await ensureAccount(db, auth, student.email, 'student', student.id, summary);
  }

  return summary;
}

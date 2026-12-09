// Lecture du profil applicatif (AD-5) : le rôle est lu en base, jamais depuis le client.
import { eq } from 'drizzle-orm';
import type { Database } from './client';
import { profiles } from './schema';

export interface Profile {
  role: 'student' | 'admin';
  /** Étudiant représenté : renseigné si et seulement si le rôle est `student`. */
  studentId: string | null;
}

/** Profil d'un compte Supabase Auth, ou `null` si aucun profil n'existe. */
export async function findProfile(db: Database, userId: string): Promise<Profile | null> {
  const rows = await db
    .select({ role: profiles.role, studentId: profiles.studentId })
    .from(profiles)
    .where(eq(profiles.id, userId))
    .limit(1);
  return rows[0] ?? null;
}

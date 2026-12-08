// Profil applicatif d'un compte Supabase Auth : son rôle, et l'étudiant qu'il représente (AD-5).
// `authUsers` sert uniquement à la clé étrangère : il ne doit jamais être réexporté par le schéma,
// sinon drizzle-kit générerait un `CREATE TABLE "auth"."users"`.
import { sql } from 'drizzle-orm';
import { check, pgEnum, pgTable, uuid } from 'drizzle-orm/pg-core';
import { authUsers } from 'drizzle-orm/supabase';
import { timestamps } from './columns';
import { students } from './students';

export const userRoleEnum = pgEnum('user_role', ['student', 'admin']);

export const profiles = pgTable(
  'profiles',
  {
    /** Identifiant du compte Supabase Auth (`auth.users.id`). */
    id: uuid()
      .primaryKey()
      .references(() => authUsers.id, { onDelete: 'cascade' }),
    role: userRoleEnum().notNull(),
    /** Étudiant représenté : renseigné si et seulement si le rôle est `student`. */
    studentId: uuid()
      .unique('profiles_student_id_unique')
      .references(() => students.id, { onDelete: 'restrict' }),
    ...timestamps(),
  },
  (t) => [check('profiles_role_student', sql`(${t.role} = 'student') = (${t.studentId} is not null)`)],
).enableRLS();

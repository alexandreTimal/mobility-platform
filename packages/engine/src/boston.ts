// Boston (acceptation immédiate) : tour par tour, chaque étudiant encore sans place propose son
// vœu du tour ; la destination accepte définitivement les mieux classés dans la limite de ses
// places, et refuse les autres. Un admis n'est jamais délogé : l'algorithme n'est pas stable.
import { type AssignmentInput, type AssignmentResult, assignmentInputSchema, type Explanation } from '@mobility/shared';
import { type Candidate, compareIds, createPriority } from './priority';

type Student = AssignmentInput['students'][number];

interface Admitted extends Candidate {
  readonly destinationId: string;
}

/** Au plus 5 tours (un par vœu). Le premier vœu de chacun passe avant tous les seconds vœux. */
export function boston(input: AssignmentInput): AssignmentResult {
  const { seed, destinations, students } = assignmentInputSchema.parse(input);
  const compare = createPriority({ seed, destinations, students });
  const places = new Map(destinations.map((d) => [d.id, d.places]));
  /** Admis définitifs de chaque destination, du prioritaire au dernier. */
  const held = new Map<string, Candidate[]>(destinations.map((d) => [d.id, []]));
  const obtained = new Map<string, string>();
  /** Pourquoi le vœu `index` d'un étudiant a été refusé (hors inéligibilité). */
  const refusals = new Map<string, Map<number, Explanation>>();

  const rounds = Math.max(0, ...students.map((s) => s.wishes.length));
  for (let round = 0; round < rounds; round++) {
    const applicants = new Map<string, Array<Admitted & { student: Student }>>();
    for (const student of students) {
      const wish = student.wishes[round];
      if (obtained.has(student.id) || wish === undefined || wish.ineligibility !== null) continue;
      const list = applicants.get(wish.destinationId) ?? [];
      list.push({
        student,
        studentId: student.id,
        destinationId: wish.destinationId,
        score: wish.score,
        tiebreak: wish.tiebreak,
      });
      applicants.set(wish.destinationId, list);
    }

    for (const [destinationId, list] of applicants) {
      const admitted = held.get(destinationId) as Candidate[];
      const free = (places.get(destinationId) as number) - admitted.length;
      list.sort(compare);
      for (const accepted of list.slice(0, Math.max(0, free))) {
        admitted.push(accepted);
        obtained.set(accepted.studentId, destinationId);
      }
      admitted.sort(compare);
      const last = admitted.at(-1);
      for (const refused of list.slice(Math.max(0, free))) {
        const reason: Explanation =
          free <= 0
            ? { reason: 'full', destinationId, round: round + 1 }
            : { reason: 'outranked', destinationId, lastAdmittedScore: last?.score ?? null };
        const byWish = refusals.get(refused.studentId) ?? new Map<number, Explanation>();
        byWish.set(round, reason);
        refusals.set(refused.studentId, byWish);
      }
    }
  }

  const assignments = [...students]
    .sort((a, b) => compareIds(a.id, b.id))
    .map((student) => {
      const destinationId = obtained.get(student.id) ?? null;
      const index = student.wishes.findIndex((w) => w.destinationId === destinationId);
      const better = index === -1 ? student.wishes : student.wishes.slice(0, index);
      const explanations = better.map((wish, rank): Explanation => {
        if (wish.ineligibility !== null) {
          return { reason: 'ineligible', destinationId: wish.destinationId, ...wish.ineligibility };
        }
        return refusals.get(student.id)?.get(rank) as Explanation;
      });
      return { studentId: student.id, destinationId, explanations };
    });

  return { assignments };
}

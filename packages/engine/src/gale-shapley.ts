// Gale-Shapley (acceptation différée), les étudiants proposant.
import { type AssignmentInput, type AssignmentResult, assignmentInputSchema, type Explanation } from '@mobility/shared';
import { type Candidate, compareIds, createPriority } from './priority';

type Student = AssignmentInput['students'][number];

interface Applicant extends Candidate {
  readonly student: Student;
  /** Indice du prochain vœu à proposer. */
  next: number;
  /** Score pour la destination du vœu en cours. */
  score: number;
  /** Valeurs de départage pour la destination du vœu en cours. */
  tiebreak: readonly number[] | undefined;
}

/**
 * Affectation stable et la meilleure possible pour les étudiants parmi les affectations
 * stables. Au plus 5 propositions par étudiant.
 */
export function galeShapley(input: AssignmentInput): AssignmentResult {
  const { seed, destinations, students } = assignmentInputSchema.parse(input);
  const compare = createPriority({ seed, destinations, students });
  const places = new Map(destinations.map((d) => [d.id, d.places]));
  /** Admis provisoires de chaque destination, du prioritaire au dernier. */
  const held = new Map<string, Applicant[]>(destinations.map((d) => [d.id, []]));

  const applicants: Applicant[] = students.map((student) => ({
    student,
    studentId: student.id,
    next: 0,
    score: 0,
    tiebreak: undefined,
  }));
  const free = [...applicants];

  for (let applicant = free.pop(); applicant !== undefined; applicant = free.pop()) {
    const wish = applicant.student.wishes[applicant.next];
    if (wish === undefined) continue; // vœux épuisés : non affecté
    applicant.next += 1;
    if (wish.ineligibility !== null) {
      free.push(applicant);
      continue;
    }
    applicant.score = wish.score;
    applicant.tiebreak = wish.tiebreak;
    const admitted = held.get(wish.destinationId) as Applicant[];
    const position = admitted.findIndex((other) => compare(applicant, other) < 0);
    admitted.splice(position === -1 ? admitted.length : position, 0, applicant);
    if (admitted.length > (places.get(wish.destinationId) as number)) {
      free.push(admitted.pop() as Applicant);
    }
  }

  const assigned = new Map<string, string>();
  for (const [destinationId, admitted] of held) {
    for (const { studentId } of admitted) assigned.set(studentId, destinationId);
  }

  const assignments = [...students]
    .sort((a, b) => compareIds(a.id, b.id))
    .map((student) => {
      const destinationId = assigned.get(student.id) ?? null;
      const obtained = student.wishes.findIndex((w) => w.destinationId === destinationId);
      const better = obtained === -1 ? student.wishes : student.wishes.slice(0, obtained);
      const explanations = better.map((wish): Explanation => {
        if (wish.ineligibility !== null) {
          return { reason: 'ineligible', destinationId: wish.destinationId, ...wish.ineligibility };
        }
        // Une destination qui a refusé un candidat éligible est pleine à la fin.
        const last = held.get(wish.destinationId)?.at(-1);
        return { reason: 'outranked', destinationId: wish.destinationId, lastAdmittedScore: last?.score ?? null };
      });
      return { studentId: student.id, destinationId, explanations };
    });

  return { assignments };
}

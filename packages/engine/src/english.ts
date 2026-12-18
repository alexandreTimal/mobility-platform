// Conversion d'un score d'anglais en rang CECRL (AD-15) : A1 = 1, A2 = 2, B1 = 3, B2 = 4, C1 = 5, C2 = 6.
//
// TOEIC Listening & Reading : ETS associe des scores minimaux à chaque niveau, de A1 à C1
// seulement (aucun C2). Le total d'un niveau est la somme de ses seuils d'écoute et de lecture
// (A1 60+60, A2 110+115, B1 275+275, B2 400+385, C1 490+455).
//   https://www.ets.org/pdfs/toeic/toeic-mapping-cefr-reference.pdf
// IELTS : ielts.org précise que la correspondance n'est pas exacte. Seuils retenus : B2 à 5,5,
// C1 à 7, C2 à 8,5 (ielts.org/news-and-insights/everything-you-need-to-know-about-ielts-and-the-cefr).
// Les seuils A2 (3) et B1 (4) viennent de sources non officielles (tableaux IDP / British Council).

/** Rang CECRL des niveaux de destination (`min_english_level`). */
export const CEFR_RANK = { A2: 2, B1: 3, B2: 4, C1: 5, C2: 6 } as const;

/** Score minimal pour atteindre le rang `index + 1`, du plus bas au plus haut. */
const TOEIC_THRESHOLDS = [0, 225, 550, 785, 945] as const; // rangs 1 à 5
const IELTS_THRESHOLDS = [0, 3, 4, 5.5, 7, 8.5] as const; // rangs 1 à 6

/** Rang CECRL (1 à 6) d'un score. Un TOEIC ne dépasse jamais C1 (rang 5). */
export function cefrRank(test: 'TOEIC' | 'IELTS', score: number): number {
  const thresholds = test === 'TOEIC' ? TOEIC_THRESHOLDS : IELTS_THRESHOLDS;
  return thresholds.filter((threshold) => score >= threshold).length;
}

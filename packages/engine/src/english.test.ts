import { describe, expect, it } from 'vitest';
import { CEFR_RANK, cefrRank } from './english';

describe('cefrRank', () => {
  it.each([
    [119, 1],
    [120, 1],
    [224, 1],
    [225, 2],
    [549, 2],
    [550, 3],
    [784, 3],
    [785, 4],
    [944, 4],
    [945, 5],
    [990, 5],
  ])('TOEIC %s → rang %s', (score, rank) => {
    expect(cefrRank('TOEIC', score)).toBe(rank);
  });

  it.each([
    [0, 1],
    [2.5, 1],
    [3, 2],
    [3.5, 2],
    [4, 3],
    [5, 3],
    [5.5, 4],
    [6.5, 4],
    [7, 5],
    [8, 5],
    [8.5, 6],
    [9, 6],
  ])('IELTS %s → rang %s', (score, rank) => {
    expect(cefrRank('IELTS', score)).toBe(rank);
  });

  it('est croissante sur toute l’échelle', () => {
    const toeic = Array.from({ length: 99 }, (_, i) => cefrRank('TOEIC', 10 + i * 10));
    const ielts = Array.from({ length: 19 }, (_, i) => cefrRank('IELTS', i * 0.5));
    for (const ranks of [toeic, ielts]) {
      expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
    }
  });

  it('expose les rangs des niveaux de destination', () => {
    expect(CEFR_RANK).toEqual({ A2: 2, B1: 3, B2: 4, C1: 5, C2: 6 });
  });
});

/**
 * FSRS-4.5 spaced-repetition scheduler (open algorithm by Jarrett Ye et al.).
 * Default weights; target retention 90%. Grades: 1 Again, 2 Hard, 3 Good, 4 Easy.
 */
export type Grade = 1 | 2 | 3 | 4;

export type CardState = {
  id: string;
  due: number;          // epoch ms
  stability: number;    // days
  difficulty: number;   // 1..10
  reps: number;
  lapses: number;
  lastReview?: number;  // epoch ms
  updatedAt: number;
};

export const W = [
  0.4872, 1.4003, 3.7145, 13.8206, 5.1618, 1.2298, 0.8975, 0.031,
  1.6474, 0.1367, 1.0461, 2.1072, 0.0793, 0.3246, 1.587, 0.2272, 2.8755,
];
const DECAY = -0.5;
const FACTOR = 19 / 81; // so that R(S) = 0.9 at t = S
const DAY = 86_400_000;
export const RETENTION = 0.9;

const clampD = (d: number) => Math.min(10, Math.max(1, d));

export function retrievability(elapsedDays: number, stability: number): number {
  return Math.pow(1 + (FACTOR * elapsedDays) / stability, DECAY);
}

export function intervalDays(stability: number, retention = RETENTION): number {
  const i = (stability / FACTOR) * (Math.pow(retention, 1 / DECAY) - 1);
  return Math.max(1, Math.round(i));
}

const initD = (g: Grade) => clampD(W[4] - Math.exp(W[5] * (g - 1)) + 1);

export function newCard(id: string, now: number): CardState {
  return { id, due: now, stability: 0, difficulty: 0, reps: 0, lapses: 0, updatedAt: now };
}

export function review(card: CardState, grade: Grade, now: number): CardState {
  let { stability: s, difficulty: d } = card;
  if (card.reps === 0) {
    s = W[grade - 1];
    d = initD(grade);
  } else {
    const elapsed = Math.max(0, (now - (card.lastReview ?? now)) / DAY);
    const r = retrievability(elapsed, s);
    const nextD = d - W[6] * (grade - 3);
    d = clampD(W[7] * initD(4) + (1 - W[7]) * nextD);
    if (grade === 1) {
      s = Math.min(s, W[11] * Math.pow(d, -W[12]) * (Math.pow(s + 1, W[13]) - 1) * Math.exp(W[14] * (1 - r)));
    } else {
      const hard = grade === 2 ? W[15] : 1;
      const easy = grade === 4 ? W[16] : 1;
      s = s * (Math.exp(W[8]) * (11 - d) * Math.pow(s, -W[9]) * (Math.exp(W[10] * (1 - r)) - 1) * hard * easy + 1);
    }
  }
  const days = grade === 1 ? 0 : intervalDays(s);
  const due = grade === 1 ? now + 10 * 60_000 : now + days * DAY;
  return {
    ...card, stability: s, difficulty: d, reps: card.reps + 1,
    lapses: card.lapses + (grade === 1 && card.reps > 0 ? 1 : 0),
    lastReview: now, due, updatedAt: now,
  };
}

export const isDue = (c: CardState, now: number) => c.due <= now;

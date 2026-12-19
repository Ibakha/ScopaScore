// Primiera scoring for a 40-card Italian deck.
// Each player counts their single best card in each of the four suits.
// A player missing any suit cannot win Primiera; ties award nobody.

export type Suit = 'denari' | 'coppe' | 'spade' | 'bastoni';

export const SUITS: { key: Suit; label: string; symbol: string }[] = [
  { key: 'denari', label: 'Coins', symbol: '♦' },
  { key: 'coppe', label: 'Cups', symbol: '♥' },
  { key: 'spade', label: 'Swords', symbol: '♠' },
  { key: 'bastoni', label: 'Clubs', symbol: '♣' },
];

// Ordered from highest to lowest Primiera value. Face cards (Fante, Cavallo,
// Re — i.e. 8, 9, 10) are all worth 10, so they share one choice.
export const PRIMIERA_CARDS: { rank: string; label: string; value: number }[] = [
  { rank: '7', label: '7', value: 21 },
  { rank: '6', label: '6', value: 18 },
  { rank: 'A', label: 'A', value: 16 },
  { rank: '5', label: '5', value: 15 },
  { rank: '4', label: '4', value: 14 },
  { rank: '3', label: '3', value: 13 },
  { rank: '2', label: '2', value: 12 },
  { rank: 'F', label: 'Face', value: 10 },
];

const VALUE_BY_RANK: Record<string, number> = Object.fromEntries(
  PRIMIERA_CARDS.map((c) => [c.rank, c.value])
);

/** Best card rank chosen per suit; missing key = no card of that suit. */
export type PrimieraHand = Partial<Record<Suit, string>>;

export function handTotal(hand: PrimieraHand): number {
  return SUITS.reduce((sum, s) => sum + (hand[s.key] ? VALUE_BY_RANK[hand[s.key]!] ?? 0 : 0), 0);
}

export function isCompleteHand(hand: PrimieraHand): boolean {
  return SUITS.every((s) => !!hand[s.key]);
}

export type PrimieraResult =
  | { kind: 'winner'; playerId: number; total: number }
  | { kind: 'tie'; playerIds: number[]; total: number }
  | { kind: 'none' };

/** Decide Primiera among players. Only complete hands (all four suits) qualify. */
export function primieraWinner(hands: Record<number, PrimieraHand>): PrimieraResult {
  const eligible = Object.entries(hands)
    .filter(([, h]) => isCompleteHand(h))
    .map(([id, h]) => ({ id: Number(id), total: handTotal(h) }));
  if (eligible.length === 0) return { kind: 'none' };
  const best = Math.max(...eligible.map((e) => e.total));
  const top = eligible.filter((e) => e.total === best);
  return top.length === 1
    ? { kind: 'winner', playerId: top[0].id, total: best }
    : { kind: 'tie', playerIds: top.map((t) => t.id), total: best };
}

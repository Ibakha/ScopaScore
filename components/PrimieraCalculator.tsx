import { useMemo } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../hooks/useTheme';
import { type ThemeColors } from '../constants/Colors';
import {
  PRIMIERA_CARDS,
  SUITS,
  handTotal,
  isCompleteHand,
  primieraWinner,
  type PrimieraHand,
  type PrimieraResult,
  type Suit,
} from '../utils/primiera';

export type CalcPlayer = { id: number; name: string };

type Props = {
  players: CalcPlayer[];
  hands: Record<number, PrimieraHand>;
  onChange: (hands: Record<number, PrimieraHand>) => void;
};

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    card: {
      backgroundColor: c.card,
      borderRadius: 12,
      padding: 14,
      marginBottom: 14,
      borderWidth: 2,
      borderColor: 'transparent',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.15,
      shadowRadius: 2,
      elevation: 2,
    },
    cardWinner: { borderColor: c.accent },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 10,
    },
    name: { fontSize: 16, fontWeight: 'bold', color: c.primary, flex: 1 },
    total: { fontSize: 22, fontWeight: '900', color: c.primary },
    totalIncomplete: { color: c.textMuted },
    suitRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
    suitLabel: { width: 34, alignItems: 'center' },
    suitSymbol: { fontSize: 18, color: c.text },
    suitSymbolRed: { color: c.danger },
    chips: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 5 },
    chip: {
      minWidth: 32,
      paddingHorizontal: 6,
      paddingVertical: 6,
      borderRadius: 8,
      borderWidth: 1.2,
      borderColor: c.border,
      backgroundColor: c.card,
      alignItems: 'center',
    },
    chipActive: { backgroundColor: c.primary, borderColor: c.primary },
    chipText: { fontSize: 13, fontWeight: '600', color: c.text },
    chipTextActive: { color: c.accent },
    hint: { fontSize: 11, color: c.textMuted, marginTop: 2 },
  });

export function resultText(result: PrimieraResult, players: CalcPlayer[]): string {
  const name = (id: number) => players.find((p) => p.id === id)?.name ?? '?';
  switch (result.kind) {
    case 'winner':
      return `${name(result.playerId)} wins Primiera with ${result.total}`;
    case 'tie':
      return `Tie at ${result.total} (${result.playerIds.map(name).join(', ')}) — no point`;
    default:
      return 'No complete hand yet — every suit is needed to win';
  }
}

export function PrimieraCalculator({ players, hands, onChange }: Props) {
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const result = primieraWinner(hands);

  const toggle = (playerId: number, suit: Suit, rank: string) => {
    const hand = { ...(hands[playerId] ?? {}) };
    if (hand[suit] === rank) delete hand[suit];
    else hand[suit] = rank;
    onChange({ ...hands, [playerId]: hand });
  };

  return (
    <View>
      {players.map((player) => {
        const hand = hands[player.id] ?? {};
        const complete = isCompleteHand(hand);
        const isWinner = result.kind === 'winner' && result.playerId === player.id;
        return (
          <View key={player.id} style={[styles.card, isWinner && styles.cardWinner]}>
            <View style={styles.header}>
              <Text style={styles.name}>
                {isWinner ? '★ ' : ''}
                {player.name}
              </Text>
              <Text style={[styles.total, !complete && styles.totalIncomplete]}>
                {handTotal(hand)}
              </Text>
            </View>
            {SUITS.map((suit) => (
              <View key={suit.key} style={styles.suitRow}>
                <View style={styles.suitLabel}>
                  <Text
                    style={[
                      styles.suitSymbol,
                      (suit.key === 'denari' || suit.key === 'coppe') && styles.suitSymbolRed,
                    ]}
                    accessibilityLabel={suit.label}
                  >
                    {suit.symbol}
                  </Text>
                </View>
                <View style={styles.chips}>
                  {PRIMIERA_CARDS.map((card) => {
                    const active = hand[suit.key] === card.rank;
                    return (
                      <TouchableOpacity
                        key={card.rank}
                        style={[styles.chip, active && styles.chipActive]}
                        onPress={() => toggle(player.id, suit.key, card.rank)}
                        accessibilityLabel={`${player.name} best ${suit.label}: ${card.label}`}
                      >
                        <Text style={[styles.chipText, active && styles.chipTextActive]}>
                          {card.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            ))}
            {!complete && (
              <Text style={styles.hint}>Pick the best card held in each suit (missing suit = can't win)</Text>
            )}
          </View>
        );
      })}
    </View>
  );
}

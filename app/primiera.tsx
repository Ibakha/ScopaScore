import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../hooks/useTheme';
import { type ThemeColors } from '../constants/Colors';
import { PrimieraCalculator, resultText, type CalcPlayer } from '../components/PrimieraCalculator';
import { primieraWinner, type PrimieraHand } from '../utils/primiera';

const MAX_PLAYERS = 6;

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: c.background },
    content: { padding: 16, paddingBottom: 40 },
    intro: { fontSize: 13, color: c.textSecondary, marginBottom: 12 },
    nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
    input: {
      flex: 1,
      backgroundColor: c.inputBg,
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingVertical: 10,
      fontSize: 15,
      borderWidth: 1,
      borderColor: c.border,
      color: c.text,
    },
    smallBtn: {
      width: 34,
      height: 34,
      borderRadius: 17,
      backgroundColor: c.danger,
      alignItems: 'center',
      justifyContent: 'center',
    },
    smallBtnText: { color: '#fff', fontSize: 18, fontWeight: 'bold', lineHeight: 20 },
    actions: { flexDirection: 'row', gap: 10, marginTop: 4, marginBottom: 14 },
    outlineBtn: {
      flex: 1,
      borderWidth: 1.5,
      borderColor: c.primary,
      borderRadius: 10,
      paddingVertical: 10,
      alignItems: 'center',
    },
    outlineBtnText: { color: c.primary, fontWeight: '600' },
    result: {
      backgroundColor: c.primary,
      borderRadius: 12,
      padding: 14,
      marginBottom: 14,
    },
    resultText: { color: c.accent, fontSize: 16, fontWeight: 'bold', textAlign: 'center' },
  });

export default function PrimieraScreen() {
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const [players, setPlayers] = useState<CalcPlayer[]>([
    { id: 1, name: 'Player 1' },
    { id: 2, name: 'Player 2' },
  ]);
  const [hands, setHands] = useState<Record<number, PrimieraHand>>({});
  const nextId = Math.max(0, ...players.map((p) => p.id)) + 1;

  const addPlayer = () =>
    setPlayers((prev) => [...prev, { id: nextId, name: `Player ${prev.length + 1}` }]);
  const removePlayer = (id: number) => {
    setPlayers((prev) => prev.filter((p) => p.id !== id));
    setHands((prev) => {
      const { [id]: _removed, ...rest } = prev;
      return rest;
    });
  };
  const rename = (id: number, name: string) =>
    setPlayers((prev) => prev.map((p) => (p.id === id ? { ...p, name } : p)));

  const visibleHands = Object.fromEntries(players.map((p) => [p.id, hands[p.id] ?? {}]));
  const result = primieraWinner(visibleHands);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.intro}>
        For each player, tap the best card they captured in each suit. 7 = 21, 6 = 18, Ace = 16,
        5 = 15, 4 = 14, 3 = 13, 2 = 12, face cards = 10.
      </Text>

      {players.map((p) => (
        <View key={p.id} style={styles.nameRow}>
          <TextInput
            style={styles.input}
            value={p.name}
            onChangeText={(t) => rename(p.id, t)}
            placeholder="Player name"
            placeholderTextColor={theme.textMuted}
          />
          {players.length > 2 && (
            <TouchableOpacity style={styles.smallBtn} onPress={() => removePlayer(p.id)}>
              <Text style={styles.smallBtnText}>×</Text>
            </TouchableOpacity>
          )}
        </View>
      ))}
      <View style={styles.actions}>
        {players.length < MAX_PLAYERS && (
          <TouchableOpacity style={styles.outlineBtn} onPress={addPlayer}>
            <Text style={styles.outlineBtnText}>+ Add Player</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={styles.outlineBtn} onPress={() => setHands({})}>
          <Text style={styles.outlineBtnText}>Clear Cards</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.result}>
        <Text style={styles.resultText}>{resultText(result, players)}</Text>
      </View>

      <PrimieraCalculator players={players} hands={visibleHands} onChange={setHands} />
    </ScrollView>
  );
}

import { useMemo, useRef, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import { useDatabase } from '../db/context';
import { createGame } from '../db/queries';
import { useTheme } from '../hooks/useTheme';
import { type ThemeColors } from '../constants/Colors';

// A 40-card Italian deck is used. Need 4 table cards + 3 per player per deal.
// One deck supports up to 12 players (4 + 3×12 = 40).
function decksNeeded(playerCount: number): number {
  return Math.max(1, Math.ceil((4 + 3 * playerCount) / 40));
}

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: c.background },
    content: { padding: 20, paddingBottom: 40 },
    label: { fontSize: 16, fontWeight: '600', color: c.primary, marginBottom: 12, marginTop: 8 },
    infoCard: {
      backgroundColor: c.card,
      borderRadius: 12,
      padding: 14,
      marginBottom: 20,
      borderLeftWidth: 4,
      borderLeftColor: c.accent,
    },
    infoRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
    infoLabel: { fontSize: 14, color: c.textSecondary },
    infoValue: { fontSize: 14, fontWeight: '700', color: c.primary },
    infoNote: { fontSize: 12, color: c.textMuted, marginTop: 6 },
    playerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 10 },
    playerBadge: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: c.primary,
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    },
    playerBadgeText: { color: c.accent, fontWeight: 'bold', fontSize: 15 },
    input: {
      flex: 1,
      backgroundColor: c.inputBg,
      borderRadius: 10,
      paddingHorizontal: 14,
      paddingVertical: 12,
      fontSize: 16,
      borderWidth: 1,
      borderColor: c.border,
      color: c.text,
    },
    removeBtn: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: c.danger,
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    },
    removeBtnText: { color: '#fff', fontSize: 20, fontWeight: 'bold', lineHeight: 22 },
    addBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1.5,
      borderColor: c.primary,
      borderStyle: 'dashed',
      borderRadius: 10,
      paddingVertical: 12,
      marginTop: 4,
      gap: 8,
    },
    addBtnText: { color: c.primary, fontSize: 15, fontWeight: '600' },
    startBtn: {
      backgroundColor: c.primary,
      paddingVertical: 16,
      borderRadius: 12,
      alignItems: 'center',
      marginTop: 24,
    },
    startBtnText: { color: c.accent, fontSize: 18, fontWeight: 'bold' },
    scoreInput: {
      backgroundColor: c.inputBg,
      borderRadius: 10,
      paddingHorizontal: 14,
      paddingVertical: 12,
      fontSize: 16,
      borderWidth: 1,
      borderColor: c.border,
      color: c.text,
      marginBottom: 24,
      width: 120,
    },
  });

export default function NewGameScreen() {
  const db = useDatabase();
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const [players, setPlayers] = useState(['', '']);
  const [winningScoreText, setWinningScoreText] = useState('11');
  const inputRefs = useRef<(TextInput | null)[]>([]);

  const addPlayer = () => {
    setPlayers((prev) => [...prev, '']);
    // Focus the new input after render
    setTimeout(() => inputRefs.current[players.length]?.focus(), 100);
  };

  const removePlayer = (index: number) => {
    setPlayers((prev) => prev.filter((_, i) => i !== index));
  };

  const updateName = (index: number, value: string) => {
    setPlayers((prev) => prev.map((n, i) => (i === index ? value : n)));
  };

  const { decks, cardsPerDeal, totalCards } = useMemo(() => {
    const n = players.length;
    const d = decksNeeded(n);
    return { decks: d, cardsPerDeal: 4 + 3 * n, totalCards: d * 40 };
  }, [players.length]);

  const handleStart = async () => {
    if (players.some((n) => n.trim().length === 0)) {
      Alert.alert('Missing Names', 'Please enter a name for every player.');
      return;
    }
    const winningScore = parseInt(winningScoreText, 10);
    if (!winningScoreText || isNaN(winningScore) || winningScore < 1) {
      Alert.alert('Invalid Score', 'Points to win must be a number greater than 0.');
      return;
    }
    const gameId = await createGame(db, players.map((n) => n.trim()), winningScore);
    router.replace(`/game/${gameId}`);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      {/* Cards needed info */}
      <Text style={styles.label}>Cards Required</Text>
      <View style={styles.infoCard}>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Players</Text>
          <Text style={styles.infoValue}>{players.length}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Cards per deal</Text>
          <Text style={styles.infoValue}>{cardsPerDeal} cards</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Decks needed</Text>
          <Text style={styles.infoValue}>{decks} deck{decks > 1 ? 's' : ''} ({totalCards} cards)</Text>
        </View>
        <Text style={styles.infoNote}>
          4 table cards + 3 per player per deal · 1 deck = 40 cards
        </Text>
      </View>

      {/* Winning score */}
      <Text style={styles.label}>Points to Win</Text>
      <TextInput
        style={styles.scoreInput}
        value={winningScoreText}
        onChangeText={setWinningScoreText}
        keyboardType="number-pad"
        maxLength={4}
        placeholderTextColor={theme.textMuted}
        placeholder="11"
      />

      {/* Player list */}
      <Text style={styles.label}>Player Names</Text>
      {players.map((name, i) => (
        <View key={i} style={styles.playerRow}>
          <View style={styles.playerBadge}>
            <Text style={styles.playerBadgeText}>{i + 1}</Text>
          </View>
          <TextInput
            ref={(r) => { inputRefs.current[i] = r; }}
            style={styles.input}
            placeholder={`Player ${i + 1}`}
            placeholderTextColor={theme.textMuted}
            value={name}
            onChangeText={(v) => updateName(i, v)}
            maxLength={20}
            returnKeyType="next"
            onSubmitEditing={() => {
              if (i < players.length - 1) inputRefs.current[i + 1]?.focus();
              else addPlayer();
            }}
          />
          {players.length > 2 && (
            <TouchableOpacity style={styles.removeBtn} onPress={() => removePlayer(i)}>
              <Text style={styles.removeBtnText}>−</Text>
            </TouchableOpacity>
          )}
        </View>
      ))}

      <TouchableOpacity style={styles.addBtn} onPress={addPlayer}>
        <Text style={styles.addBtnText}>+ Add Player</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.startBtn} onPress={handleStart}>
        <Text style={styles.startBtnText}>Start Game</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { Alert, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useDatabase } from '../../../db/context';
import { addRound, finishGame, getGame, getPlayerTotals, getPlayers } from '../../../db/queries';
import { useTheme } from '../../../hooks/useTheme';
import { type ThemeColors } from '../../../constants/Colors';
import type { Player } from '../../../types';
import { PrimieraCalculator, resultText } from '../../../components/PrimieraCalculator';
import { primieraWinner, type PrimieraHand } from '../../../utils/primiera';

type BonusKey = 'carte' | 'denari' | 'settebello' | 'primiera';

const BONUSES: { key: BonusKey; label: string; description: string }[] = [
  { key: 'carte', label: 'Carte', description: 'Most cards captured' },
  { key: 'denari', label: 'Denari', description: 'Most Coins (♦) captured' },
  { key: 'settebello', label: 'Settebello', description: 'Captured the 7 of Coins (7♦)' },
  { key: 'primiera', label: 'Primiera', description: 'Best Primiera hand' },
];

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: c.background },
    content: { padding: 16, paddingBottom: 40 },
    card: {
      backgroundColor: c.card,
      borderRadius: 12,
      padding: 16,
      marginBottom: 14,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.15,
      shadowRadius: 2,
      elevation: 2,
    },
    cardTitle: { fontSize: 16, fontWeight: 'bold', color: c.primary, marginBottom: 4 },
    cardSubtitle: { fontSize: 12, color: c.textMuted, marginBottom: 14 },
    scopaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 12,
    },
    playerName: { fontSize: 15, fontWeight: '500', color: c.text, flex: 1 },
    stepper: { flexDirection: 'row', alignItems: 'center', gap: 16 },
    stepBtn: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: c.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    stepBtnText: { color: c.accent, fontSize: 22, fontWeight: 'bold', lineHeight: 24 },
    scopaCount: {
      fontSize: 22,
      fontWeight: 'bold',
      color: c.primary,
      minWidth: 30,
      textAlign: 'center',
    },
    bonusOptions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    bonusBtn: {
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 20,
      borderWidth: 1.5,
      borderColor: c.primary,
      backgroundColor: c.card,
    },
    bonusBtnActive: { backgroundColor: c.primary },
    bonusBtnNone: { borderColor: c.noneBtn, backgroundColor: c.noneBtnBg },
    bonusBtnText: { fontSize: 14, fontWeight: '500', color: c.primary },
    bonusBtnTextActive: { color: c.accent },
    bonusBtnNoneText: { color: c.noneBtn },
    saveBtn: {
      backgroundColor: c.primary,
      paddingVertical: 16,
      borderRadius: 12,
      alignItems: 'center',
      marginTop: 8,
    },
    saveBtnText: { color: c.accent, fontSize: 18, fontWeight: 'bold' },
    calcLink: {
      alignSelf: 'flex-start',
      marginTop: 12,
      paddingHorizontal: 12,
      paddingVertical: 7,
      borderRadius: 8,
      backgroundColor: c.accent,
    },
    calcLinkText: { color: c.primary, fontWeight: '700', fontSize: 13 },
    modalHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingVertical: 14,
      backgroundColor: c.headerBg,
    },
    modalTitle: { color: c.headerTint, fontSize: 18, fontWeight: 'bold' },
    modalClose: { color: c.headerTint, fontSize: 15, fontWeight: '600' },
    resultBox: { backgroundColor: c.primary, borderRadius: 12, padding: 14, marginBottom: 14 },
    resultText: { color: c.accent, fontSize: 15, fontWeight: 'bold', textAlign: 'center' },
  });

export default function RoundScreen() {
  const db = useDatabase();
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const { id } = useLocalSearchParams<{ id: string }>();
  const gameId = Number(id);

  const [players, setPlayers] = useState<Player[]>([]);
  const [winningScore, setWinningScore] = useState(11);
  const [scopas, setScopas] = useState<Record<number, number>>({});
  const [bonuses, setBonuses] = useState<Record<BonusKey, number | null>>({
    carte: null,
    denari: null,
    settebello: null,
    primiera: null,
  });

  const [calcOpen, setCalcOpen] = useState(false);
  const [hands, setHands] = useState<Record<number, PrimieraHand>>({});
  const calcResult = primieraWinner(hands);

  const applyPrimiera = () => {
    setBonuses((prev) => ({
      ...prev,
      primiera: calcResult.kind === 'winner' ? calcResult.playerId : null,
    }));
    setCalcOpen(false);
  };

  useEffect(() => {
    (async () => {
      const [p, game] = await Promise.all([getPlayers(db, gameId), getGame(db, gameId)]);
      setPlayers(p);
      if (game) setWinningScore(game.winning_score);
      const initial: Record<number, number> = {};
      p.forEach((pl) => { initial[pl.id] = 0; });
      setScopas(initial);
    })();
  }, [db, gameId]);

  const adjustScopas = (playerId: number, delta: number) => {
    setScopas((prev) => ({
      ...prev,
      [playerId]: Math.max(0, (prev[playerId] ?? 0) + delta),
    }));
  };

  const selectBonus = (key: BonusKey, playerId: number) => {
    setBonuses((prev) => ({ ...prev, [key]: prev[key] === playerId ? null : playerId }));
  };

  const handleSave = async () => {
    const scores = players.map((player) => ({
      playerId: player.id,
      scopas: scopas[player.id] ?? 0,
      carte: bonuses.carte === player.id ? 1 : 0,
      denari: bonuses.denari === player.id ? 1 : 0,
      settebello: bonuses.settebello === player.id ? 1 : 0,
      primiera: bonuses.primiera === player.id ? 1 : 0,
    }));

    await addRound(db, gameId, scores);

    const totals = await getPlayerTotals(db, gameId);
    const topScore = Math.max(...totals.map((p) => p.total_points));

    if (topScore >= winningScore) {
      const topPlayers = totals.filter((p) => p.total_points === topScore);
      if (topPlayers.length === 1) {
        await finishGame(db, gameId, topPlayers[0].id);
        Alert.alert(
          'Game Over!',
          `${topPlayers[0].name} wins with ${topPlayers[0].total_points} points!`,
          [{ text: 'View Scores', onPress: () => router.back() }]
        );
        return;
      }
    }

    router.back();
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Scope (Sweeps)</Text>
        <Text style={styles.cardSubtitle}>Each sweep this round = 1 point</Text>
        {players.map((player) => (
          <View key={player.id} style={styles.scopaRow}>
            <Text style={styles.playerName}>{player.name}</Text>
            <View style={styles.stepper}>
              <TouchableOpacity style={styles.stepBtn} onPress={() => adjustScopas(player.id, -1)}>
                <Text style={styles.stepBtnText}>−</Text>
              </TouchableOpacity>
              <Text style={styles.scopaCount}>{scopas[player.id] ?? 0}</Text>
              <TouchableOpacity style={styles.stepBtn} onPress={() => adjustScopas(player.id, 1)}>
                <Text style={styles.stepBtnText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </View>

      {BONUSES.map(({ key, label, description }) => (
        <View key={key} style={styles.card}>
          <Text style={styles.cardTitle}>{label}</Text>
          <Text style={styles.cardSubtitle}>{description}</Text>
          <View style={styles.bonusOptions}>
            {players.map((player) => (
              <TouchableOpacity
                key={player.id}
                style={[styles.bonusBtn, bonuses[key] === player.id && styles.bonusBtnActive]}
                onPress={() => selectBonus(key, player.id)}
              >
                <Text
                  style={[
                    styles.bonusBtnText,
                    bonuses[key] === player.id && styles.bonusBtnTextActive,
                  ]}
                >
                  {player.name}
                </Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={[styles.bonusBtn, bonuses[key] === null && styles.bonusBtnNone]}
              onPress={() => setBonuses((prev) => ({ ...prev, [key]: null }))}
            >
              <Text
                style={[styles.bonusBtnText, bonuses[key] === null && styles.bonusBtnNoneText]}
              >
                Tie / None
              </Text>
            </TouchableOpacity>
          </View>
          {key === 'primiera' && (
            <TouchableOpacity style={styles.calcLink} onPress={() => setCalcOpen(true)}>
              <Text style={styles.calcLinkText}>Calculate Primiera</Text>
            </TouchableOpacity>
          )}
        </View>
      ))}

      <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
        <Text style={styles.saveBtnText}>Save Round</Text>
      </TouchableOpacity>

      <Modal visible={calcOpen} animationType="slide" onRequestClose={() => setCalcOpen(false)}>
        <View style={styles.container}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Primiera Calculator</Text>
            <TouchableOpacity onPress={() => setCalcOpen(false)}>
              <Text style={styles.modalClose}>Cancel</Text>
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={styles.content}>
            <View style={styles.resultBox}>
              <Text style={styles.resultText}>{resultText(calcResult, players)}</Text>
            </View>
            <PrimieraCalculator players={players} hands={hands} onChange={setHands} />
            <TouchableOpacity style={styles.saveBtn} onPress={applyPrimiera}>
              <Text style={styles.saveBtnText}>
                {calcResult.kind === 'winner' ? 'Apply Result' : 'Apply (No Point)'}
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </Modal>
    </ScrollView>
  );
}

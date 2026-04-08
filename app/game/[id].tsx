import { useCallback, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useDatabase } from '../../db/context';
import { finishGame, getGame, getPlayerTotals, getRoundDetails } from '../../db/queries';
import { useTheme } from '../../hooks/useTheme';
import { type ThemeColors } from '../../constants/Colors';
import type { PlayerTotal, RoundDetail } from '../../types';

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: c.background },
    content: { padding: 16, paddingBottom: 40 },
    winnerBanner: {
      backgroundColor: c.accent,
      borderRadius: 12,
      padding: 16,
      alignItems: 'center',
      marginBottom: 16,
    },
    winnerText: { fontSize: 20, fontWeight: 'bold', color: c.primary },
    card: {
      backgroundColor: c.card,
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.15,
      shadowRadius: 2,
      elevation: 2,
    },
    cardTitle: { fontSize: 16, fontWeight: 'bold', color: c.primary, marginBottom: 14 },
    playerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
    playerInfo: { width: 100 },
    playerName: { fontSize: 15, fontWeight: '600', color: c.text },
    scopasLabel: { fontSize: 12, color: c.textMuted },
    scoreTrack: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
    scoreBar: { height: 20, borderRadius: 10, backgroundColor: c.scoreBar, minWidth: 4 },
    scoreBarWin: { backgroundColor: c.accent },
    scoreText: { fontSize: 18, fontWeight: 'bold', color: c.primary },
    targetLabel: {
      fontSize: 12,
      color: c.textMuted,
      textAlign: 'right',
      borderTopWidth: 1,
      borderTopColor: c.border,
      paddingTop: 10,
      marginTop: 4,
    },
    actionRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
    addRoundBtn: {
      flex: 1,
      backgroundColor: c.primary,
      paddingVertical: 14,
      borderRadius: 10,
      alignItems: 'center',
    },
    addRoundBtnText: { color: c.accent, fontSize: 16, fontWeight: 'bold' },
    endGameBtn: {
      backgroundColor: c.danger,
      paddingVertical: 14,
      paddingHorizontal: 20,
      borderRadius: 10,
      alignItems: 'center',
    },
    endGameBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
    roundRow: {
      paddingVertical: 10,
      borderBottomWidth: 1,
      borderBottomColor: c.border,
    },
    roundLabel: { fontSize: 14, fontWeight: '600', color: c.primary, marginBottom: 2 },
    roundSummary: { fontSize: 13, color: c.textSecondary },
    roundDetail: {
      marginTop: 10,
      backgroundColor: c.roundDetailBg,
      borderRadius: 8,
      padding: 8,
    },
    detailHeader: { flexDirection: 'row', marginBottom: 6 },
    detailHeaderText: { fontWeight: 'bold', color: c.textMuted, fontSize: 11 },
    detailRow: { flexDirection: 'row', marginBottom: 4 },
    detailCell: { flex: 1, fontSize: 13, color: c.text, textAlign: 'center' },
    detailName: { flex: 2, textAlign: 'left', fontWeight: '500' },
    detailTotal: { fontWeight: 'bold', color: c.primary },
  });

export default function GameScreen() {
  const db = useDatabase();
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const { id } = useLocalSearchParams<{ id: string }>();
  const gameId = Number(id);

  const [players, setPlayers] = useState<PlayerTotal[]>([]);
  const [rounds, setRounds] = useState<RoundDetail[]>([]);
  const [isFinished, setIsFinished] = useState(false);
  const [winnerId, setWinnerId] = useState<number | null>(null);
  const [winningScore, setWinningScore] = useState(11);
  const [expandedRound, setExpandedRound] = useState<number | null>(null);

  const loadData = useCallback(async () => {
    const game = await getGame(db, gameId);
    if (!game) return;
    setIsFinished(!!game.finished);
    setWinnerId(game.winner_id);
    setWinningScore(game.winning_score);
    setPlayers(await getPlayerTotals(db, gameId));
    setRounds(await getRoundDetails(db, gameId));
  }, [db, gameId]);

  useFocusEffect(useCallback(() => { loadData(); }, [loadData]));

  const winnerName = players.find((p) => p.id === winnerId)?.name;
  const roundNumbers = [...new Set(rounds.map((r) => r.round_number))];
  const maxPoints = Math.max(...players.map((p) => p.total_points), 0);

  const handleEndGame = () => {
    if (players.length === 0) return;
    const topScore = Math.max(...players.map((p) => p.total_points));
    const leaders = players.filter((p) => p.total_points === topScore);
    if (leaders.length > 1) {
      Alert.alert('Tie', 'Multiple players are tied. Play another round to break the tie.');
      return;
    }
    const leader = leaders[0];
    Alert.alert(
      'End Game',
      `Declare ${leader.name} as the winner with ${leader.total_points} points?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'End Game',
          onPress: async () => { await finishGame(db, gameId, leader.id); loadData(); },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {isFinished && winnerName && (
        <View style={styles.winnerBanner}>
          <Text style={styles.winnerText}>Winner: {winnerName}</Text>
        </View>
      )}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Scoreboard</Text>
        {players.map((player) => (
          <View key={player.id} style={styles.playerRow}>
            <View style={styles.playerInfo}>
              <Text style={styles.playerName}>{player.name}</Text>
              <Text style={styles.scopasLabel}>{player.total_scopas} scope</Text>
            </View>
            <View style={styles.scoreTrack}>
              <View
                style={[
                  styles.scoreBar,
                  { width: `${Math.min((player.total_points / Math.max(maxPoints, 11)) * 100, 100)}%` },
                  player.total_points >= 11 && styles.scoreBarWin,
                ]}
              />
              <Text style={styles.scoreText}>{player.total_points}</Text>
            </View>
          </View>
        ))}
        <Text style={styles.targetLabel}>Target: {winningScore} points</Text>
      </View>

      {!isFinished && (
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.addRoundBtn}
            onPress={() => router.push(`/game/${gameId}/round`)}
          >
            <Text style={styles.addRoundBtnText}>+ Add Round</Text>
          </TouchableOpacity>
          {players.some((p) => p.total_points >= winningScore) && (
            <TouchableOpacity style={styles.endGameBtn} onPress={handleEndGame}>
              <Text style={styles.endGameBtnText}>End Game</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {roundNumbers.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Round History</Text>
          {roundNumbers.map((roundNum) => {
            const entries = rounds.filter((r) => r.round_number === roundNum);
            const isExpanded = expandedRound === roundNum;
            return (
              <TouchableOpacity
                key={roundNum}
                style={styles.roundRow}
                onPress={() => setExpandedRound(isExpanded ? null : roundNum)}
              >
                <Text style={styles.roundLabel}>Round {roundNum}</Text>
                <Text style={styles.roundSummary}>
                  {entries.map((e) => `${e.player_name}: +${e.round_total}`).join('   ')}
                </Text>
                {isExpanded && (
                  <View style={styles.roundDetail}>
                    <View style={styles.detailHeader}>
                      <Text style={[styles.detailCell, styles.detailName, styles.detailHeaderText]}>Player</Text>
                      <Text style={[styles.detailCell, styles.detailHeaderText]}>Sc</Text>
                      <Text style={[styles.detailCell, styles.detailHeaderText]}>Ca</Text>
                      <Text style={[styles.detailCell, styles.detailHeaderText]}>De</Text>
                      <Text style={[styles.detailCell, styles.detailHeaderText]}>7♦</Text>
                      <Text style={[styles.detailCell, styles.detailHeaderText]}>Pr</Text>
                      <Text style={[styles.detailCell, styles.detailHeaderText]}>Tot</Text>
                    </View>
                    {entries.map((entry) => (
                      <View key={entry.player_id} style={styles.detailRow}>
                        <Text style={[styles.detailCell, styles.detailName]}>{entry.player_name}</Text>
                        <Text style={styles.detailCell}>{entry.scopas}</Text>
                        <Text style={styles.detailCell}>{entry.carte}</Text>
                        <Text style={styles.detailCell}>{entry.denari}</Text>
                        <Text style={styles.detailCell}>{entry.settebello}</Text>
                        <Text style={styles.detailCell}>{entry.primiera}</Text>
                        <Text style={[styles.detailCell, styles.detailTotal]}>{entry.round_total}</Text>
                      </View>
                    ))}
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      )}
    </ScrollView>
  );
}

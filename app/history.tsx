import { useCallback, useMemo, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useDatabase } from '../db/context';
import { deleteGame, getGames } from '../db/queries';
import { useTheme } from '../hooks/useTheme';
import { type ThemeColors } from '../constants/Colors';
import type { GameListItem } from '../types';

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: c.background },
    list: { padding: 16, paddingBottom: 40 },
    gameCard: {
      backgroundColor: c.card,
      borderRadius: 12,
      padding: 16,
      marginBottom: 10,
      flexDirection: 'row',
      alignItems: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.12,
      shadowRadius: 2,
      elevation: 2,
    },
    cardLeft: { flex: 1 },
    playerNames: { fontSize: 16, fontWeight: '600', color: c.text, marginBottom: 4 },
    gameDate: { fontSize: 13, color: c.textSecondary },
    finishedBadge: {
      backgroundColor: c.badgeFinishedBg,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 20,
    },
    finishedBadgeText: { color: c.badgeFinishedText, fontSize: 12, fontWeight: '600' },
    activeBadge: {
      backgroundColor: c.badgeActiveBg,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 20,
    },
    activeBadgeText: { color: c.badgeActiveText, fontSize: 12, fontWeight: '600' },
    empty: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
    emptyTitle: { fontSize: 18, fontWeight: 'bold', color: c.primary, marginBottom: 8 },
    emptySubtitle: { fontSize: 14, color: c.textSecondary, textAlign: 'center' },
  });

export default function HistoryScreen() {
  const db = useDatabase();
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const [games, setGames] = useState<GameListItem[]>([]);

  const loadGames = useCallback(async () => {
    setGames(await getGames(db));
  }, [db]);

  useFocusEffect(useCallback(() => { loadGames(); }, [loadGames]));

  const handleDelete = (gameId: number) => {
    Alert.alert('Delete Game', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => { await deleteGame(db, gameId); loadGames(); },
      },
    ]);
  };

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

  if (games.length === 0) {
    return (
      <View style={[styles.container, styles.empty]}>
        <Text style={styles.emptyTitle}>No games yet</Text>
        <Text style={styles.emptySubtitle}>Finished games will appear here.</Text>
      </View>
    );
  }

  return (
    <FlatList
      style={styles.container}
      data={games}
      keyExtractor={(item) => String(item.id)}
      contentContainerStyle={styles.list}
      renderItem={({ item }) => (
        <TouchableOpacity
          style={styles.gameCard}
          onPress={() => router.push(`/game/${item.id}`)}
          onLongPress={() => handleDelete(item.id)}
        >
          <View style={styles.cardLeft}>
            <Text style={styles.playerNames}>{item.player_names}</Text>
            <Text style={styles.gameDate}>{formatDate(item.created_at)}</Text>
          </View>
          <View>
            {item.finished ? (
              <View style={styles.finishedBadge}>
                <Text style={styles.finishedBadgeText}>Finished</Text>
              </View>
            ) : (
              <View style={styles.activeBadge}>
                <Text style={styles.activeBadgeText}>Active</Text>
              </View>
            )}
          </View>
        </TouchableOpacity>
      )}
    />
  );
}

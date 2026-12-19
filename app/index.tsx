import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useDatabase } from '../db/context';
import { getGames } from '../db/queries';
import { useTheme } from '../hooks/useTheme';
import { type ThemeColors } from '../constants/Colors';
import type { GameListItem } from '../types';

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: c.background },

    // Hero section
    hero: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 32,
    },
    suits: {
      fontSize: 32,
      letterSpacing: 8,
      marginBottom: 16,
      color: c.accent,
    },
    title: {
      fontSize: 64,
      fontWeight: '900',
      color: c.primary,
      letterSpacing: 6,
      marginBottom: 6,
    },
    subtitle: {
      fontSize: 14,
      color: c.textSecondary,
      letterSpacing: 3,
      textTransform: 'uppercase',
      marginBottom: 8,
    },
    divider: {
      width: 40,
      height: 2,
      backgroundColor: c.accent,
      borderRadius: 1,
    },

    // Menu section
    menu: {
      paddingHorizontal: 24,
      paddingBottom: 40,
      gap: 12,
    },

    // Continue button (accent/gold — most prominent)
    continueBtn: {
      backgroundColor: c.accent,
      paddingVertical: 18,
      borderRadius: 14,
      alignItems: 'center',
      shadowColor: c.accent,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.35,
      shadowRadius: 8,
      elevation: 6,
    },
    continueBtnText: { color: c.primary, fontSize: 17, fontWeight: '800', letterSpacing: 1 },
    continueSub: { color: c.primary, fontSize: 12, opacity: 0.7, marginTop: 2 },

    // Primary button (green)
    primaryBtn: {
      backgroundColor: c.primary,
      paddingVertical: 18,
      borderRadius: 14,
      alignItems: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.2,
      shadowRadius: 4,
      elevation: 3,
    },
    primaryBtnText: { color: c.accent, fontSize: 17, fontWeight: '700', letterSpacing: 1 },

    // Secondary buttons row
    secondaryRow: { flexDirection: 'row', gap: 12 },
    secondaryBtn: {
      flex: 1,
      paddingVertical: 16,
      borderRadius: 14,
      alignItems: 'center',
      borderWidth: 1.5,
      borderColor: c.border,
      backgroundColor: c.card,
    },
    secondaryBtnText: { color: c.text, fontSize: 15, fontWeight: '600' },
  });

export default function MainMenu() {
  const db = useDatabase();
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const [activeGame, setActiveGame] = useState<GameListItem | null>(null);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const games = await getGames(db);
        const ongoing = games.find((g) => !g.finished) ?? null;
        setActiveGame(ongoing);
      })();
    }, [db])
  );

  return (
    <View style={styles.container}>
      {/* Hero */}
      <View style={styles.hero}>
        <Text style={styles.suits}>♠ ♥ ♦ ♣</Text>
        <Text style={styles.title}>SCOPA</Text>
        <Text style={styles.subtitle}>Score Tracker</Text>
        <View style={styles.divider} />
      </View>

      {/* Menu */}
      <View style={styles.menu}>
        {activeGame && (
          <TouchableOpacity
            style={styles.continueBtn}
            onPress={() => router.push(`/game/${activeGame.id}`)}
          >
            <Text style={styles.continueBtnText}>Continue Game</Text>
            <Text style={styles.continueSub}>{activeGame.player_names}</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity style={styles.primaryBtn} onPress={() => router.push('/new-game')}>
          <Text style={styles.primaryBtnText}>New Game</Text>
        </TouchableOpacity>

        <View style={styles.secondaryRow}>
          <TouchableOpacity style={styles.secondaryBtn} onPress={() => router.push('/history')}>
            <Text style={styles.secondaryBtnText}>History</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.secondaryBtn} onPress={() => router.push('/rules')}>
            <Text style={styles.secondaryBtnText}>Rules</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.secondaryBtn} onPress={() => router.push('/primiera')}>
          <Text style={styles.secondaryBtnText}>Primiera Calculator</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

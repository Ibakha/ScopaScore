import { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../hooks/useTheme';
import { type ThemeColors } from '../constants/Colors';

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: c.background },
    content: { padding: 16, paddingBottom: 40 },
    section: {
      backgroundColor: c.card,
      borderRadius: 12,
      marginBottom: 12,
      overflow: 'hidden',
    },
    sectionHeader: { backgroundColor: c.primary, padding: 12 },
    sectionTitle: { color: c.accent, fontSize: 16, fontWeight: 'bold' },
    sectionContent: { padding: 14, fontSize: 14, color: c.text, lineHeight: 22 },
  });

const RULES = [
  {
    title: 'Overview',
    content:
      'Scopa is an Italian card game played with a 40-card Italian deck (or a standard 52-card deck without 8s, 9s, and 10s). Players take turns playing cards to capture matching cards from the table.',
  },
  {
    title: 'Setup',
    content:
      'Deal 3 cards to each player and place 4 cards face-up on the table. Players take turns; when all hands are empty, deal again until the deck is exhausted.',
  },
  {
    title: 'Playing a Card',
    content:
      "On your turn, play one card from your hand:\n\n• If a table card matches your card's value, capture both.\n• If multiple table cards sum to your card's value, capture them all.\n• A single match takes priority over a sum capture when both are possible.\n• If no capture is possible, leave your card face-up on the table.",
  },
  {
    title: 'Scopa (Sweep)',
    content:
      "If you capture ALL remaining cards from the table, that's a Scopa! Turn one of your captured cards face-up as a reminder. Each scopa = 1 point.",
  },
  {
    title: 'End of Round',
    content:
      'When all cards are dealt and played, the last player to make a capture takes any remaining table cards (this does NOT count as a scopa). Then count points for the round.',
  },
  {
    title: 'Scoring',
    content:
      'Each round, award 1 point for each of the following:\n\n• Scope — each sweep made during the round\n• Carte — player with the most captured cards\n• Denari — player with the most Coins (♦) cards\n• Settebello — player who captured the 7 of Coins (7♦)\n• Primiera — player with the best Primiera hand\n\nIf Carte, Denari, or Primiera is tied, no one scores that point.',
  },
  {
    title: 'Primiera',
    content:
      'Each player selects their best card from each of the four suits. Primiera card values:\n\n7 = 21 pts\n6 = 18 pts\nAce = 16 pts\n5 = 15 pts\n4 = 14 pts\n3 = 13 pts\n2 = 12 pts\n8, 9, 10 = 10 pts\n\nAdd up the best card from each suit. Highest total wins Primiera. If a player is missing a suit, they cannot win Primiera.',
  },
  {
    title: 'Winning',
    content:
      'The first player to reach 11 points wins. If multiple players reach 11 at the end of the same round, the highest score wins. If still tied, play another round.',
  },
];

export default function RulesScreen() {
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {RULES.map((section, i) => (
        <View key={i} style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
          </View>
          <Text style={styles.sectionContent}>{section.content}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

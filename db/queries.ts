import { type SQLiteDatabase } from 'expo-sqlite';
import type { GameListItem, Player, PlayerTotal, RoundDetail } from '../types';

export async function createGame(db: SQLiteDatabase, playerNames: string[], winningScore = 11): Promise<number> {
  const result = await db.runAsync('INSERT INTO games (created_at, winning_score) VALUES (datetime("now"), ?)', [winningScore]);
  const gameId = result.lastInsertRowId;
  for (let i = 0; i < playerNames.length; i++) {
    await db.runAsync(
      'INSERT INTO players (game_id, name, position) VALUES (?, ?, ?)',
      [gameId, playerNames[i], i]
    );
  }
  return gameId;
}

export async function getGames(db: SQLiteDatabase): Promise<GameListItem[]> {
  return await db.getAllAsync<GameListItem>(`
    SELECT g.id, g.created_at, g.finished, g.winner_id,
      GROUP_CONCAT(p.name, ', ') as player_names
    FROM games g
    LEFT JOIN players p ON p.game_id = g.id
    GROUP BY g.id
    ORDER BY g.created_at DESC
  `);
}

export async function getGame(
  db: SQLiteDatabase,
  gameId: number
): Promise<{ id: number; finished: number; winner_id: number | null; winning_score: number } | null> {
  return await db.getFirstAsync<{ id: number; finished: number; winner_id: number | null; winning_score: number }>(
    'SELECT id, finished, winner_id, winning_score FROM games WHERE id = ?',
    [gameId]
  );
}

export async function getPlayers(db: SQLiteDatabase, gameId: number): Promise<Player[]> {
  return await db.getAllAsync<Player>(
    'SELECT * FROM players WHERE game_id = ? ORDER BY position',
    [gameId]
  );
}

export async function getPlayerTotals(db: SQLiteDatabase, gameId: number): Promise<PlayerTotal[]> {
  return await db.getAllAsync<PlayerTotal>(`
    SELECT
      p.id,
      p.name,
      p.position,
      COALESCE(SUM(se.scopas + se.carte + se.denari + se.settebello + se.primiera), 0) as total_points,
      COALESCE(SUM(se.scopas), 0) as total_scopas
    FROM players p
    LEFT JOIN score_entries se ON se.player_id = p.id
    WHERE p.game_id = ?
    GROUP BY p.id
    ORDER BY p.position
  `, [gameId]);
}

export async function getRoundCount(db: SQLiteDatabase, gameId: number): Promise<number> {
  const result = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM rounds WHERE game_id = ?',
    [gameId]
  );
  return result?.count ?? 0;
}

export async function addRound(
  db: SQLiteDatabase,
  gameId: number,
  scores: {
    playerId: number;
    scopas: number;
    carte: number;
    denari: number;
    settebello: number;
    primiera: number;
  }[]
): Promise<void> {
  const roundCount = await getRoundCount(db, gameId);
  const roundResult = await db.runAsync(
    'INSERT INTO rounds (game_id, round_number) VALUES (?, ?)',
    [gameId, roundCount + 1]
  );
  const roundId = roundResult.lastInsertRowId;
  for (const score of scores) {
    await db.runAsync(
      'INSERT INTO score_entries (round_id, player_id, scopas, carte, denari, settebello, primiera) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [roundId, score.playerId, score.scopas, score.carte, score.denari, score.settebello, score.primiera]
    );
  }
}

export async function finishGame(db: SQLiteDatabase, gameId: number, winnerId: number): Promise<void> {
  await db.runAsync(
    'UPDATE games SET finished = 1, winner_id = ? WHERE id = ?',
    [winnerId, gameId]
  );
}

export async function deleteGame(db: SQLiteDatabase, gameId: number): Promise<void> {
  await db.runAsync('DELETE FROM games WHERE id = ?', [gameId]);
}

export async function getRoundDetails(db: SQLiteDatabase, gameId: number): Promise<RoundDetail[]> {
  return await db.getAllAsync<RoundDetail>(`
    SELECT
      r.id as round_id,
      r.round_number,
      se.player_id,
      p.name as player_name,
      se.scopas,
      se.carte,
      se.denari,
      se.settebello,
      se.primiera,
      (se.scopas + se.carte + se.denari + se.settebello + se.primiera) as round_total
    FROM rounds r
    JOIN score_entries se ON se.round_id = r.id
    JOIN players p ON p.id = se.player_id
    WHERE r.game_id = ?
    ORDER BY r.round_number, p.position
  `, [gameId]);
}

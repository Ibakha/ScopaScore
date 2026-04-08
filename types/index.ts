export interface Game {
  id: number;
  created_at: string;
  finished: number;
  winner_id: number | null;
  winning_score: number;
}

export interface Player {
  id: number;
  game_id: number;
  name: string;
  position: number;
}

export interface Round {
  id: number;
  game_id: number;
  round_number: number;
}

export interface ScoreEntry {
  id: number;
  round_id: number;
  player_id: number;
  scopas: number;
  carte: number;
  denari: number;
  settebello: number;
  primiera: number;
}

export interface PlayerTotal {
  id: number;
  name: string;
  position: number;
  total_points: number;
  total_scopas: number;
}

export interface GameListItem {
  id: number;
  created_at: string;
  finished: number;
  winner_id: number | null;
  player_names: string;
}

export interface RoundDetail {
  round_id: number;
  round_number: number;
  player_id: number;
  player_name: string;
  scopas: number;
  carte: number;
  denari: number;
  settebello: number;
  primiera: number;
  round_total: number;
}

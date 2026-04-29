export interface Player {
  id: number;
  name: string;
  initial_rating: number;
}

export interface Match {
  id: number;
  date: string;
  player_a: string;
  player_b: string;
  score_a: number;
  score_b: number;
  winner: string;
  rating_a_before: number;
  rating_b_before: number;
  rating_a_after: number;
  rating_b_after: number;
  created_at: string;
}

export interface LeaderboardEntry {
  name: string;
  rating: number;
  games: number;
  form: string;
}

export interface HeadToHeadRecord {
  wins: number;
  losses: number;
  percentage: string;
}

export interface PlayerMatch {
  id: number;
  date: string;
  opponent: string;
  result: "Win" | "Loss";
  score: string;
  eloBefore: number;
  eloAfter: number;
  deltaElo: number;
}

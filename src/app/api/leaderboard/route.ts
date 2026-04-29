import { initDb } from "@/lib/db";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

interface PlayerRow {
  name: string;
  initial_rating: number;
}

interface MatchRow {
  player_a: string;
  player_b: string;
  winner: string;
  rating_a_after: number;
  rating_b_after: number;
}

export async function GET() {
  const db = await initDb();
  const playersResult = await db.execute(
    "SELECT * FROM players ORDER BY name"
  );
  const matchesResult = await db.execute(
    "SELECT * FROM matches ORDER BY date ASC, id ASC"
  );

  const players = playersResult.rows as unknown as PlayerRow[];
  const matches = matchesResult.rows as unknown as MatchRow[];

  const leaderboard = players.map((player) => {
    const playerMatches = matches.filter(
      (m) => m.player_a === player.name || m.player_b === player.name
    );

    let currentRating = player.initial_rating;
    if (playerMatches.length > 0) {
      const lastMatch = playerMatches[playerMatches.length - 1];
      currentRating =
        lastMatch.player_a === player.name
          ? lastMatch.rating_a_after
          : lastMatch.rating_b_after;
    }

    const last5 = playerMatches.slice(-5).map((m) => {
      return m.winner === player.name ? "W" : "L";
    });

    return {
      name: player.name,
      rating: Math.round(currentRating * 100) / 100,
      games: playerMatches.length,
      form: last5.join(""),
    };
  });

  leaderboard.sort((a, b) => b.rating - a.rating);
  return NextResponse.json(leaderboard);
}

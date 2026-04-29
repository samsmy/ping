import { initDb } from "@/lib/db";
import { calculateNewRatings } from "@/lib/elo";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

interface SeedMatch {
  date: string;
  player_a: string;
  player_b: string;
  score_a: number;
  score_b: number;
  winner: string;
}

export async function POST(request: Request) {
  const { players, matches } = (await request.json()) as {
    players: { name: string; initial_rating: number }[];
    matches: SeedMatch[];
  };

  const db = await initDb();

  const existingMatches = await db.execute(
    "SELECT COUNT(*) as count FROM matches"
  );
  if ((existingMatches.rows[0].count as number) > 0) {
    return NextResponse.json({ message: "Database already seeded" });
  }

  for (const p of players) {
    await db.execute({
      sql: "INSERT OR IGNORE INTO players (name, initial_rating) VALUES (?, ?)",
      args: [p.name, p.initial_rating],
    });
  }

  const ratings: Record<string, number> = {};
  for (const p of players) {
    ratings[p.name] = p.initial_rating;
  }

  for (const m of matches) {
    const ratingA = ratings[m.player_a] ?? 1000;
    const ratingB = ratings[m.player_b] ?? 1000;
    const aWon = m.winner === m.player_a;
    const { newRatingA, newRatingB } = calculateNewRatings(
      ratingA,
      ratingB,
      aWon,
      m.score_a,
      m.score_b
    );

    await db.execute({
      sql: `INSERT INTO matches (date, player_a, player_b, score_a, score_b, winner, rating_a_before, rating_b_before, rating_a_after, rating_b_after)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        m.date,
        m.player_a,
        m.player_b,
        m.score_a,
        m.score_b,
        m.winner,
        ratingA,
        ratingB,
        newRatingA,
        newRatingB,
      ],
    });

    ratings[m.player_a] = newRatingA;
    ratings[m.player_b] = newRatingB;
  }

  return NextResponse.json({
    success: true,
    playersSeeded: players.length,
    matchesSeeded: matches.length,
    finalRatings: ratings,
  });
}

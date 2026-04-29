import { initDb } from "@/lib/db";
import { calculateNewRatings } from "@/lib/elo";
import { NextResponse } from "next/server";
import type { Client } from "@libsql/client";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = await initDb();
  const result = await db.execute(
    "SELECT * FROM matches ORDER BY date ASC, id ASC"
  );
  return NextResponse.json(result.rows);
}

async function getPlayerCurrentRating(
  db: Client,
  playerName: string
): Promise<number> {
  const playerResult = await db.execute({
    sql: "SELECT initial_rating FROM players WHERE name = ?",
    args: [playerName],
  });
  const initialRating =
    playerResult.rows.length > 0
      ? (playerResult.rows[0].initial_rating as number)
      : 1000;

  const lastAsA = await db.execute({
    sql: "SELECT id, rating_a_after FROM matches WHERE player_a = ? ORDER BY date DESC, id DESC LIMIT 1",
    args: [playerName],
  });
  const lastAsB = await db.execute({
    sql: "SELECT id, rating_b_after FROM matches WHERE player_b = ? ORDER BY date DESC, id DESC LIMIT 1",
    args: [playerName],
  });

  if (lastAsA.rows.length === 0 && lastAsB.rows.length === 0)
    return initialRating;

  const idA =
    lastAsA.rows.length > 0 ? (lastAsA.rows[0].id as number) : -1;
  const idB =
    lastAsB.rows.length > 0 ? (lastAsB.rows[0].id as number) : -1;

  if (idA > idB) return lastAsA.rows[0].rating_a_after as number;
  return lastAsB.rows[0].rating_b_after as number;
}

export async function POST(request: Request) {
  const { date, player_a, player_b, score_a, score_b } = await request.json();

  if (!date || !player_a || !player_b || score_a == null || score_b == null) {
    return NextResponse.json(
      { error: "All fields are required" },
      { status: 400 }
    );
  }
  if (player_a === player_b) {
    return NextResponse.json(
      { error: "Players must be different" },
      { status: 400 }
    );
  }
  if (score_a === score_b) {
    return NextResponse.json(
      { error: "Draws are not allowed" },
      { status: 400 }
    );
  }

  const db = await initDb();
  const winner = score_a > score_b ? player_a : player_b;
  const ratingA = await getPlayerCurrentRating(db, player_a);
  const ratingB = await getPlayerCurrentRating(db, player_b);
  const { newRatingA, newRatingB } = calculateNewRatings(
    ratingA,
    ratingB,
    winner === player_a,
    score_a,
    score_b
  );

  await db.execute({
    sql: `INSERT INTO matches (date, player_a, player_b, score_a, score_b, winner, rating_a_before, rating_b_before, rating_a_after, rating_b_after)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      date,
      player_a,
      player_b,
      score_a,
      score_b,
      winner,
      ratingA,
      ratingB,
      newRatingA,
      newRatingB,
    ],
  });

  return NextResponse.json({ success: true });
}

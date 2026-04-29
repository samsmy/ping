import { initDb } from "@/lib/db";
import { calculateNewRatings } from "@/lib/elo";
import { NextResponse } from "next/server";
import type { Client } from "@libsql/client";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const { id } = await request.json();
  if (!id) {
    return NextResponse.json(
      { error: "Match ID is required" },
      { status: 400 }
    );
  }

  const db = await initDb();

  const matchResult = await db.execute({
    sql: "SELECT * FROM matches WHERE id = ?",
    args: [id],
  });
  if (matchResult.rows.length === 0) {
    return NextResponse.json({ error: "Match not found" }, { status: 404 });
  }

  await db.execute({ sql: "DELETE FROM matches WHERE id = ?", args: [id] });

  const subsequentResult = await db.execute({
    sql: "SELECT * FROM matches WHERE id > ? ORDER BY date ASC, id ASC",
    args: [id],
  });

  for (const m of subsequentResult.rows) {
    const playerAResult = await db.execute({
      sql: "SELECT initial_rating FROM players WHERE name = ?",
      args: [m.player_a as string],
    });
    const playerBResult = await db.execute({
      sql: "SELECT initial_rating FROM players WHERE name = ?",
      args: [m.player_b as string],
    });

    const initialA =
      playerAResult.rows.length > 0
        ? (playerAResult.rows[0].initial_rating as number)
        : 1000;
    const initialB =
      playerBResult.rows.length > 0
        ? (playerBResult.rows[0].initial_rating as number)
        : 1000;

    const ratingA = await getLatestRating(
      db,
      m.player_a as string,
      m.id as number,
      initialA
    );
    const ratingB = await getLatestRating(
      db,
      m.player_b as string,
      m.id as number,
      initialB
    );
    const { newRatingA, newRatingB } = calculateNewRatings(
      ratingA,
      ratingB,
      (m.winner as string) === (m.player_a as string),
      m.score_a as number,
      m.score_b as number
    );

    await db.execute({
      sql: "UPDATE matches SET rating_a_before = ?, rating_b_before = ?, rating_a_after = ?, rating_b_after = ? WHERE id = ?",
      args: [ratingA, ratingB, newRatingA, newRatingB, m.id as number],
    });
  }

  return NextResponse.json({ success: true });
}

async function getLatestRating(
  db: Client,
  playerName: string,
  beforeId: number,
  initialRating: number
): Promise<number> {
  const lastAsA = await db.execute({
    sql: "SELECT id, rating_a_after FROM matches WHERE player_a = ? AND id < ? ORDER BY date DESC, id DESC LIMIT 1",
    args: [playerName, beforeId],
  });
  const lastAsB = await db.execute({
    sql: "SELECT id, rating_b_after FROM matches WHERE player_b = ? AND id < ? ORDER BY date DESC, id DESC LIMIT 1",
    args: [playerName, beforeId],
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

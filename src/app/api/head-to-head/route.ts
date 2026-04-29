import { initDb } from "@/lib/db";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

interface PlayerRow {
  name: string;
}

interface MatchRow {
  player_a: string;
  player_b: string;
  winner: string;
}

export async function GET() {
  const db = await initDb();
  const playersResult = await db.execute(
    "SELECT * FROM players ORDER BY name"
  );
  const matchesResult = await db.execute("SELECT * FROM matches");

  const players = playersResult.rows as unknown as PlayerRow[];
  const matches = matchesResult.rows as unknown as MatchRow[];

  const playerNames = players.map((p) => p.name);
  const matrix: Record<
    string,
    Record<string, { wins: number; losses: number }>
  > = {};

  for (const a of playerNames) {
    matrix[a] = {};
    for (const b of playerNames) {
      matrix[a][b] = { wins: 0, losses: 0 };
    }
  }

  for (const m of matches) {
    if (matrix[m.player_a] && matrix[m.player_a][m.player_b]) {
      if (m.winner === m.player_a) {
        matrix[m.player_a][m.player_b].wins++;
        matrix[m.player_b][m.player_a].losses++;
      } else {
        matrix[m.player_a][m.player_b].losses++;
        matrix[m.player_b][m.player_a].wins++;
      }
    }
  }

  const result: Record<string, Record<string, string>> = {};
  for (const a of playerNames) {
    result[a] = {};
    for (const b of playerNames) {
      if (a === b) {
        result[a][b] = "—";
      } else {
        const { wins, losses } = matrix[a][b];
        const total = wins + losses;
        const pct = total > 0 ? Math.round((wins / total) * 100) : 0;
        result[a][b] =
          total > 0 ? `${wins}-${losses} (${pct}%)` : "0-0 (—)";
      }
    }
  }

  return NextResponse.json({ players: playerNames, matrix: result });
}

import { initDb } from "@/lib/db";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = await initDb();
  const result = await db.execute("SELECT * FROM players ORDER BY name");
  return NextResponse.json(result.rows);
}

export async function POST(request: Request) {
  const { name, initial_rating } = await request.json();
  if (!name || typeof name !== "string") {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }
  const db = await initDb();
  try {
    await db.execute({
      sql: "INSERT INTO players (name, initial_rating) VALUES (?, ?)",
      args: [name.trim(), initial_rating ?? 1000],
    });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Player already exists" },
      { status: 409 }
    );
  }
}

import { createClient, type Client } from "@libsql/client";

let client: Client | null = null;

export function getDb(): Client {
  if (!client) {
    const url = process.env.TURSO_DATABASE_URL || "file:pingpong.db";
    const authToken = process.env.TURSO_AUTH_TOKEN;
    client = createClient({
      url,
      ...(authToken ? { authToken } : {}),
    });
    // Run init asynchronously - callers should await initDb() on first use
  }
  return client;
}

let initialized = false;

export async function initDb(): Promise<Client> {
  const db = getDb();
  if (!initialized) {
    await db.execute(`
      CREATE TABLE IF NOT EXISTS players (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT UNIQUE NOT NULL,
        initial_rating REAL NOT NULL DEFAULT 1000
      )
    `);
    await db.execute(`
      CREATE TABLE IF NOT EXISTS matches (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date TEXT NOT NULL,
        player_a TEXT NOT NULL,
        player_b TEXT NOT NULL,
        score_a INTEGER NOT NULL,
        score_b INTEGER NOT NULL,
        winner TEXT NOT NULL,
        rating_a_before REAL NOT NULL,
        rating_b_before REAL NOT NULL,
        rating_a_after REAL NOT NULL,
        rating_b_after REAL NOT NULL,
        created_at TEXT DEFAULT (datetime('now')),
        FOREIGN KEY (player_a) REFERENCES players(name),
        FOREIGN KEY (player_b) REFERENCES players(name)
      )
    `);
    initialized = true;
  }
  return db;
}

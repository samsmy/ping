"use client";

import { useEffect, useState, useCallback } from "react";
import Leaderboard from "./components/Leaderboard";
import MatchHistory from "./components/MatchHistory";
import HeadToHead from "./components/HeadToHead";
import PlayerProfile from "./components/PlayerProfile";
import AddMatch from "./components/AddMatch";
import AddPlayer from "./components/AddPlayer";
import { LeaderboardEntry, Match, Player } from "@/lib/types";

type Tab =
  | "leaderboard"
  | "matches"
  | "head-to-head"
  | "players"
  | string;

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("leaderboard");
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [h2hData, setH2hData] = useState<{
    players: string[];
    matrix: Record<string, Record<string, string>>;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);

  const fetchAll = useCallback(async () => {
    const [lb, m, p, h2h] = await Promise.all([
      fetch("/api/leaderboard").then((r) => r.json()),
      fetch("/api/matches").then((r) => r.json()),
      fetch("/api/players").then((r) => r.json()),
      fetch("/api/head-to-head").then((r) => r.json()),
    ]);
    setLeaderboard(lb);
    setMatches(m);
    setPlayers(p);
    setH2hData(h2h);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const seedData = async () => {
    setSeeding(true);
    try {
      const [playersData, matchesData] = await Promise.all([
        fetch("/player_data.json").then((r) => r.json()),
        fetch("/match_data.json").then((r) => r.json()),
      ]);
      await fetch("/api/seed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ players: playersData, matches: matchesData }),
      });
      await fetchAll();
    } finally {
      setSeeding(false);
    }
  };

  const addMatch = async (match: {
    date: string;
    player_a: string;
    player_b: string;
    score_a: number;
    score_b: number;
  }) => {
    await fetch("/api/matches", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(match),
    });
    await fetchAll();
  };

  const deleteMatch = async (id: number) => {
    if (!confirm("Are you sure you want to delete this match?")) return;
    await fetch("/api/matches/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    await fetchAll();
  };

  const addPlayer = async (name: string) => {
    await fetch("/api/players", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    await fetchAll();
  };

  const tabs: { id: Tab; label: string }[] = [
    { id: "leaderboard", label: "Leaderboard" },
    { id: "matches", label: "Matches" },
    { id: "head-to-head", label: "Head to Head" },
    ...players.map((p) => ({ id: `player-${p.name}`, label: p.name })),
    { id: "players", label: "Players" },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-gray-500 text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">
              🏓 Ping Pong Tracker
            </h1>
            {matches.length === 0 && (
              <button
                onClick={seedData}
                disabled={seeding}
                className="px-4 py-2 bg-purple-600 text-white rounded text-sm font-medium hover:bg-purple-700 disabled:opacity-50 transition-colors"
              >
                {seeding ? "Seeding..." : "Load Historical Data"}
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-2">
        <nav className="flex gap-1 overflow-x-auto border-b border-gray-200 bg-white rounded-t-lg mt-4 px-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                activeTab === tab.id
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      <main className="max-w-7xl mx-auto px-4 pb-8">
        <div className="bg-white rounded-b-lg shadow-sm border border-t-0 border-gray-200 p-6">
          {activeTab === "leaderboard" && <Leaderboard data={leaderboard} />}

          {activeTab === "matches" && (
            <div>
              <AddMatch players={players} onSubmit={addMatch} />
              <MatchHistory data={matches} onDelete={deleteMatch} />
            </div>
          )}

          {activeTab === "head-to-head" && h2hData && (
            <HeadToHead players={h2hData.players} matrix={h2hData.matrix} />
          )}

          {activeTab === "players" && (
            <div>
              <AddPlayer onSubmit={addPlayer} />
              <div className="mt-6">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-b-2 border-gray-200">
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">
                        Name
                      </th>
                      <th className="px-4 py-3 text-right text-sm font-semibold text-gray-600">
                        Initial Rating
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {players.map((p) => (
                      <tr
                        key={p.name}
                        className="border-b border-gray-100 hover:bg-gray-50"
                      >
                        <td className="px-4 py-3 font-medium">{p.name}</td>
                        <td className="px-4 py-3 text-right font-mono">
                          {p.initial_rating}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab.startsWith("player-") && (
            <PlayerProfile
              playerName={activeTab.replace("player-", "")}
              matches={matches}
            />
          )}
        </div>
      </main>
    </div>
  );
}

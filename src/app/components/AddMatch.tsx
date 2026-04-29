"use client";

import { Player } from "@/lib/types";
import { useState } from "react";

interface Props {
  players: Player[];
  onSubmit: (match: {
    date: string;
    player_a: string;
    player_b: string;
    score_a: number;
    score_b: number;
  }) => void;
}

export default function AddMatch({ players, onSubmit }: Props) {
  const today = new Date().toISOString().split("T")[0];
  const [date, setDate] = useState(today);
  const [playerA, setPlayerA] = useState("");
  const [playerB, setPlayerB] = useState("");
  const [scoreA, setScoreA] = useState("");
  const [scoreB, setScoreB] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!playerA || !playerB || scoreA === "" || scoreB === "") return;
    if (playerA === playerB) return;
    if (parseInt(scoreA) === parseInt(scoreB)) return;
    onSubmit({
      date,
      player_a: playerA,
      player_b: playerB,
      score_a: parseInt(scoreA),
      score_b: parseInt(scoreB),
    });
    setScoreA("");
    setScoreB("");
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-gray-200 rounded-lg p-4 mb-6">
      <h3 className="font-semibold text-gray-700 mb-3">Add New Match</h3>
      <div className="grid grid-cols-1 md:grid-cols-6 gap-3 items-end">
        <div>
          <label className="block text-xs text-gray-500 mb-1">Date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Player A</label>
          <select
            value={playerA}
            onChange={(e) => setPlayerA(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select</option>
            {players.map((p) => (
              <option key={p.name} value={p.name}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Player B</label>
          <select
            value={playerB}
            onChange={(e) => setPlayerB(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select</option>
            {players
              .filter((p) => p.name !== playerA)
              .map((p) => (
                <option key={p.name} value={p.name}>
                  {p.name}
                </option>
              ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Score A</label>
          <input
            type="number"
            min="0"
            value={scoreA}
            onChange={(e) => setScoreA(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Score B</label>
          <input
            type="number"
            min="0"
            value={scoreB}
            onChange={(e) => setScoreB(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <button
            type="submit"
            disabled={
              !playerA ||
              !playerB ||
              scoreA === "" ||
              scoreB === "" ||
              playerA === playerB ||
              scoreA === scoreB
            }
            className="w-full px-4 py-2 bg-blue-600 text-white rounded text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Add Match
          </button>
        </div>
      </div>
    </form>
  );
}

"use client";

import { Match } from "@/lib/types";

interface Props {
  playerName: string;
  matches: Match[];
}

export default function PlayerProfile({ playerName, matches }: Props) {
  const playerMatches = matches
    .filter((m) => m.player_a === playerName || m.player_b === playerName)
    .map((m) => {
      const isPlayerA = m.player_a === playerName;
      return {
        id: m.id,
        date: m.date,
        opponent: isPlayerA ? m.player_b : m.player_a,
        result: m.winner === playerName ? ("Win" as const) : ("Loss" as const),
        score: isPlayerA
          ? `${m.score_a}-${m.score_b}`
          : `${m.score_b}-${m.score_a}`,
        eloBefore: isPlayerA ? m.rating_a_before : m.rating_b_before,
        eloAfter: isPlayerA ? m.rating_a_after : m.rating_b_after,
        deltaElo: isPlayerA
          ? m.rating_a_after - m.rating_a_before
          : m.rating_b_after - m.rating_b_before,
      };
    })
    .reverse();

  const wins = playerMatches.filter((m) => m.result === "Win").length;
  const losses = playerMatches.filter((m) => m.result === "Loss").length;
  const currentElo =
    playerMatches.length > 0 ? playerMatches[0].eloAfter : 1000;
  const winRate =
    playerMatches.length > 0
      ? Math.round((wins / playerMatches.length) * 100)
      : 0;

  const bestElo = playerMatches.length > 0
    ? Math.max(...playerMatches.map((m) => m.eloAfter))
    : 1000;
  const worstElo = playerMatches.length > 0
    ? Math.min(...playerMatches.map((m) => m.eloAfter))
    : 1000;

  return (
    <div>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <div className="bg-blue-50 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-blue-600">
            {Math.round(currentElo)}
          </div>
          <div className="text-xs text-gray-500 mt-1">Current Elo</div>
        </div>
        <div className="bg-green-50 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-green-600">{wins}</div>
          <div className="text-xs text-gray-500 mt-1">Wins</div>
        </div>
        <div className="bg-red-50 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-red-600">{losses}</div>
          <div className="text-xs text-gray-500 mt-1">Losses</div>
        </div>
        <div className="bg-purple-50 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-purple-600">{winRate}%</div>
          <div className="text-xs text-gray-500 mt-1">Win Rate</div>
        </div>
        <div className="bg-amber-50 rounded-lg p-4 text-center">
          <div className="text-lg font-bold text-amber-600">
            {Math.round(bestElo)} / {Math.round(worstElo)}
          </div>
          <div className="text-xs text-gray-500 mt-1">Best / Worst</div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-gray-50 border-b-2 border-gray-200">
              <th className="px-3 py-2 text-left font-semibold text-gray-600">
                Date
              </th>
              <th className="px-3 py-2 text-left font-semibold text-gray-600">
                Opponent
              </th>
              <th className="px-3 py-2 text-center font-semibold text-gray-600">
                Result
              </th>
              <th className="px-3 py-2 text-center font-semibold text-gray-600">
                Score
              </th>
              <th className="px-3 py-2 text-right font-semibold text-gray-600">
                Elo Before
              </th>
              <th className="px-3 py-2 text-right font-semibold text-gray-600">
                Elo After
              </th>
              <th className="px-3 py-2 text-right font-semibold text-gray-600">
                Δ Elo
              </th>
            </tr>
          </thead>
          <tbody>
            {playerMatches.map((m) => (
              <tr
                key={m.id}
                className="border-b border-gray-100 hover:bg-gray-50"
              >
                <td className="px-3 py-2 text-gray-500">{m.date}</td>
                <td className="px-3 py-2 font-medium">{m.opponent}</td>
                <td className="px-3 py-2 text-center">
                  <span
                    className={`inline-block px-2 py-0.5 rounded text-xs font-bold ${
                      m.result === "Win"
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {m.result}
                  </span>
                </td>
                <td className="px-3 py-2 text-center font-mono">{m.score}</td>
                <td className="px-3 py-2 text-right font-mono">
                  {Math.round(m.eloBefore)}
                </td>
                <td className="px-3 py-2 text-right font-mono">
                  {Math.round(m.eloAfter)}
                </td>
                <td
                  className={`px-3 py-2 text-right font-mono font-bold ${
                    m.deltaElo >= 0 ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {m.deltaElo >= 0 ? "+" : ""}
                  {Math.round(m.deltaElo)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

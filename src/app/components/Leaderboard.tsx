"use client";

import { LeaderboardEntry } from "@/lib/types";

interface Props {
  data: LeaderboardEntry[];
}

function getRankEmoji(index: number): string {
  if (index === 0) return "🥇";
  if (index === 1) return "🥈";
  if (index === 2) return "🥉";
  return `${index + 1}`;
}

function FormBadges({ form }: { form: string }) {
  return (
    <div className="flex gap-1">
      {form.split("").map((char, i) => (
        <span
          key={i}
          className={`inline-flex items-center justify-center w-6 h-6 rounded text-xs font-bold ${
            char === "W"
              ? "bg-green-100 text-green-800"
              : "bg-red-100 text-red-800"
          }`}
        >
          {char}
        </span>
      ))}
    </div>
  );
}

export default function Leaderboard({ data }: Props) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-gray-50 border-b-2 border-gray-200">
            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">
              Rank
            </th>
            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">
              Player
            </th>
            <th className="px-4 py-3 text-right text-sm font-semibold text-gray-600">
              Rating
            </th>
            <th className="px-4 py-3 text-right text-sm font-semibold text-gray-600">
              Games
            </th>
            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">
              Form (Last 5)
            </th>
          </tr>
        </thead>
        <tbody>
          {data.map((entry, i) => (
            <tr
              key={entry.name}
              className="border-b border-gray-100 hover:bg-blue-50 transition-colors"
            >
              <td className="px-4 py-3 text-lg">{getRankEmoji(i)}</td>
              <td className="px-4 py-3 font-medium text-gray-900">
                {entry.name}
              </td>
              <td className="px-4 py-3 text-right font-mono font-bold text-blue-600">
                {Math.round(entry.rating)}
              </td>
              <td className="px-4 py-3 text-right text-gray-600">
                {entry.games}
              </td>
              <td className="px-4 py-3">
                <FormBadges form={entry.form} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

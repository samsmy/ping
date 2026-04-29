"use client";

import { Match } from "@/lib/types";
import { useState } from "react";

interface Props {
  data: Match[];
  onDelete?: (id: number) => void;
}

export default function MatchHistory({ data, onDelete }: Props) {
  const [page, setPage] = useState(0);
  const perPage = 20;
  const reversed = [...data].reverse();
  const totalPages = Math.ceil(reversed.length / perPage);
  const displayed = reversed.slice(page * perPage, (page + 1) * perPage);

  return (
    <div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-gray-50 border-b-2 border-gray-200">
              <th className="px-3 py-2 text-left font-semibold text-gray-600">
                Date
              </th>
              <th className="px-3 py-2 text-left font-semibold text-gray-600">
                Player A
              </th>
              <th className="px-3 py-2 text-left font-semibold text-gray-600">
                Player B
              </th>
              <th className="px-3 py-2 text-center font-semibold text-gray-600">
                Score
              </th>
              <th className="px-3 py-2 text-left font-semibold text-gray-600">
                Winner
              </th>
              <th className="px-3 py-2 text-right font-semibold text-gray-600">
                Rating A
              </th>
              <th className="px-3 py-2 text-right font-semibold text-gray-600">
                Rating B
              </th>
              {onDelete && (
                <th className="px-3 py-2 text-center font-semibold text-gray-600">
                  Actions
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {displayed.map((m) => {
              const deltaA = m.rating_a_after - m.rating_a_before;
              const deltaB = m.rating_b_after - m.rating_b_before;
              return (
                <tr
                  key={m.id}
                  className="border-b border-gray-100 hover:bg-gray-50"
                >
                  <td className="px-3 py-2 text-gray-500">{m.date}</td>
                  <td
                    className={`px-3 py-2 font-medium ${
                      m.winner === m.player_a
                        ? "text-green-700"
                        : "text-gray-900"
                    }`}
                  >
                    {m.player_a}
                  </td>
                  <td
                    className={`px-3 py-2 font-medium ${
                      m.winner === m.player_b
                        ? "text-green-700"
                        : "text-gray-900"
                    }`}
                  >
                    {m.player_b}
                  </td>
                  <td className="px-3 py-2 text-center font-mono">
                    {m.score_a} - {m.score_b}
                  </td>
                  <td className="px-3 py-2 font-bold text-green-700">
                    {m.winner}
                  </td>
                  <td className="px-3 py-2 text-right font-mono text-xs">
                    {Math.round(m.rating_a_after)}
                    <span
                      className={`ml-1 ${
                        deltaA >= 0 ? "text-green-600" : "text-red-600"
                      }`}
                    >
                      ({deltaA >= 0 ? "+" : ""}
                      {Math.round(deltaA)})
                    </span>
                  </td>
                  <td className="px-3 py-2 text-right font-mono text-xs">
                    {Math.round(m.rating_b_after)}
                    <span
                      className={`ml-1 ${
                        deltaB >= 0 ? "text-green-600" : "text-red-600"
                      }`}
                    >
                      ({deltaB >= 0 ? "+" : ""}
                      {Math.round(deltaB)})
                    </span>
                  </td>
                  {onDelete && (
                    <td className="px-3 py-2 text-center">
                      <button
                        onClick={() => onDelete(m.id)}
                        className="text-red-500 hover:text-red-700 text-xs"
                      >
                        Delete
                      </button>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4 px-3">
          <span className="text-sm text-gray-500">
            Showing {page * perPage + 1}-
            {Math.min((page + 1) * perPage, reversed.length)} of{" "}
            {reversed.length}
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0}
              className="px-3 py-1 text-sm border rounded disabled:opacity-50 hover:bg-gray-50"
            >
              Previous
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              disabled={page >= totalPages - 1}
              className="px-3 py-1 text-sm border rounded disabled:opacity-50 hover:bg-gray-50"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

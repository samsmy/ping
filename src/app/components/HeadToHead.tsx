"use client";

interface Props {
  players: string[];
  matrix: Record<string, Record<string, string>>;
}

function getCellColor(cell: string): string {
  if (cell === "—") return "bg-gray-100";
  const match = cell.match(/\((\d+)%\)/);
  if (!match) return "bg-gray-50";
  const pct = parseInt(match[1]);
  if (pct >= 60) return "bg-green-100";
  if (pct >= 40) return "bg-yellow-50";
  return "bg-red-100";
}

export default function HeadToHead({ players, matrix }: Props) {
  return (
    <div className="overflow-x-auto">
      <table className="border-collapse text-sm">
        <thead>
          <tr>
            <th className="px-4 py-3 bg-gray-50 border border-gray-200 font-semibold text-gray-600">
              &nbsp;
            </th>
            {players.map((p) => (
              <th
                key={p}
                className="px-4 py-3 bg-gray-50 border border-gray-200 font-semibold text-gray-600"
              >
                {p}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {players.map((a) => (
            <tr key={a}>
              <td className="px-4 py-3 bg-gray-50 border border-gray-200 font-semibold text-gray-600">
                {a}
              </td>
              {players.map((b) => (
                <td
                  key={`${a}-${b}`}
                  className={`px-4 py-3 border border-gray-200 text-center font-mono text-xs ${getCellColor(
                    matrix[a]?.[b] || ""
                  )}`}
                >
                  {matrix[a]?.[b] || "—"}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

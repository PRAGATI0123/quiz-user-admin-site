import { formatDate } from "@/lib/format";
import type { UserCategoryStat } from "@/lib/admin-stats";

// One row per category this user has played
export default function UserCategoryTable({ rows }: { rows: UserCategoryStat[] }) {
  return (
    <section className="overflow-hidden rounded-3xl border border-primary-100 bg-white shadow-sm">
      <div className="border-b border-primary-50 px-5 py-4">
        <h2 className="font-bold text-ink">By category</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] text-left text-sm">
          <thead className="bg-primary-50 text-xs font-bold uppercase tracking-wide text-primary-800">
            <tr>
              <th className="px-5 py-3">Category</th>
              <th className="px-5 py-3 text-right">Games</th>
              <th className="px-5 py-3">Best</th>
              <th className="px-5 py-3 text-right">Average</th>
              <th className="px-5 py-3 text-right">Last played</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((row) => (
              <tr key={row.categoryId} className="hover:bg-primary-50/30">
                <td className="px-5 py-3 font-semibold text-ink">{row.name}</td>
                <td className="px-5 py-3 text-right tabular-nums text-slate-600">{row.games}</td>
                <td className="px-5 py-3">
                  <div className="flex items-center gap-2">
                    {/* Meter: fill and track are steps of the same blue */}
                    <div className="h-2 w-20 overflow-hidden rounded-full bg-primary-100" aria-hidden="true">
                      <div className="h-full rounded-full bg-primary-600" style={{ width: `${row.bestPercentage}%` }} />
                    </div>
                    <span className="font-semibold tabular-nums text-ink">{row.bestPercentage}%</span>
                  </div>
                </td>
                <td className="px-5 py-3 text-right tabular-nums text-slate-600">{row.averagePercentage}%</td>
                <td className="whitespace-nowrap px-5 py-3 text-right text-slate-500">{formatDate(row.lastPlayed)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

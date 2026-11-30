"use client";

import { useState } from "react";
import type { TimelinePoint } from "@/lib/admin-stats";

const CHART_HEIGHT = 200; // px

// Bar colors (full class names so Tailwind keeps them): normal, hovered, legend swatch
const COLORS = {
  blue: { bar: "bg-primary-600", active: "bg-primary-400" },
  grey: { bar: "bg-accent-400", active: "bg-accent-300" },
} as const;

export type ChartSeries = {
  label: string; // e.g. "Games played"
  unit: { one: string; many: string }; // e.g. { one: "game", many: "games" }
  color: keyof typeof COLORS;
  points: TimelinePoint[]; // every series uses the same hours/days/months, in the same order
};

/** A round axis maximum just above the data: 4, 5, 10, 20, 25, 50, 100... */
function niceMax(max: number) {
  if (max <= 4) return 4;
  const magnitude = 10 ** Math.floor(Math.log10(max));
  for (const step of [1, 2, 2.5, 5, 10]) {
    if (step * magnitude >= max) return step * magnitude;
  }
  return 10 * magnitude;
}

const describe = (series: ChartSeries, count: number) => `${count} ${count === 1 ? series.unit.one : series.unit.many}`;

// Grouped column chart: one column per series in every hour/day/month slot, sharing one count axis.
// The legend names the colors and shows each series' total; hovering/focusing a slot shows all its values.
export default function TimelineChart({
  title,
  series,
  periodLabel,
}: {
  title: string;
  series: ChartSeries[];
  periodLabel: string;
}) {
  const [active, setActive] = useState<number | null>(null);

  const slots = series[0]?.points ?? [];
  const max = Math.max(0, ...series.flatMap((s) => s.points.map((p) => p.count)));
  const top = niceMax(max);
  const ticks = [top, top / 2, 0];
  const labelEvery = Math.max(1, Math.ceil(slots.length / 8)); // at most ~8 axis labels

  return (
    <section className="rounded-3xl border border-primary-100 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-bold text-ink">{title}</h2>
        <p className="text-xs text-slate-500">{periodLabel}</p>
      </div>

      {/* Legend with totals for the period */}
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
        {series.map((s) => (
          <li key={s.label} className="flex items-center gap-2">
            <span className={`size-3 rounded-sm ${COLORS[s.color].bar}`} aria-hidden />
            <span className="text-slate-600">{s.label}</span>
            <span className="font-bold tabular-nums text-ink">
              {s.points.reduce((sum, p) => sum + p.count, 0).toLocaleString("en-US")}
            </span>
          </li>
        ))}
      </ul>

      {slots.length === 0 ? (
        <p className="py-12 text-center text-sm text-slate-500">Nothing to show yet.</p>
      ) : (
        <>
          <div className="mt-6 flex gap-2">
            {/* Y axis */}
            <div className="relative w-8 shrink-0 text-right text-[11px] tabular-nums text-slate-400" style={{ height: CHART_HEIGHT }}>
              {ticks.map((value) => (
                <span key={value} className="absolute right-0 -translate-y-1/2" style={{ top: `${100 - (value / top) * 100}%` }}>
                  {Number.isInteger(value) ? value : value.toFixed(1)}
                </span>
              ))}
            </div>

            {/* Plot */}
            <div className="relative min-w-0 flex-1" style={{ height: CHART_HEIGHT }} onPointerLeave={() => setActive(null)}>
              {ticks.map((value) => (
                <div
                  key={value}
                  className={`absolute inset-x-0 h-px ${value === 0 ? "bg-slate-300" : "bg-slate-100"}`}
                  style={{ top: `${100 - (value / top) * 100}%` }}
                />
              ))}

              <ol className="absolute inset-0 flex items-end gap-px sm:gap-1" aria-label={`${title}, ${periodLabel}`}>
                {slots.map((slot, i) => {
                  const isActive = active === i;
                  const tallest = Math.max(...series.map((s) => s.points[i]?.count ?? 0));
                  return (
                    <li key={slot.key} className="relative flex h-full min-w-0 flex-1 items-end justify-center">
                      {/* Hit target: the whole slot, larger than the bars */}
                      <button
                        type="button"
                        className={`absolute inset-0 cursor-default rounded-md focus-visible:outline-2 focus-visible:outline-primary-600 ${
                          isActive ? "bg-slate-50" : ""
                        }`}
                        aria-label={`${slot.fullLabel}: ${series.map((s) => describe(s, s.points[i]?.count ?? 0)).join(", ")}`}
                        onPointerEnter={() => setActive(i)}
                        onFocus={() => setActive(i)}
                        onBlur={() => setActive(null)}
                      />

                      {/* One bar per series, side by side, each up to 12px wide */}
                      <div className="pointer-events-none relative flex h-full w-full items-end justify-center gap-px">
                        {series.map((s) => {
                          const count = s.points[i]?.count ?? 0;
                          return (
                            <div
                              key={s.label}
                              className={`max-w-3 flex-1 rounded-t-sm transition-colors ${
                                isActive ? COLORS[s.color].active : COLORS[s.color].bar
                              }`}
                              style={{ height: count > 0 ? `${(count / top) * 100}%` : 0 }}
                            />
                          );
                        })}
                      </div>

                      {/* Tooltip: when, then every series' value */}
                      {isActive && (
                        <div
                          role="tooltip"
                          className={`pointer-events-none absolute z-10 mb-2 w-max -translate-y-full rounded-xl bg-ink px-3 py-2 text-left shadow-lg ${
                            i < slots.length / 2 ? "left-0" : "right-0"
                          }`}
                          style={{ bottom: `${(tallest / top) * 100}%` }}
                        >
                          <p className="text-xs text-slate-300">{slot.fullLabel}</p>
                          {series.map((s) => (
                            <p key={s.label} className="flex items-center gap-2 text-sm font-bold text-white">
                              <span className={`size-2.5 rounded-sm ${COLORS[s.color].bar}`} aria-hidden />
                              {describe(s, s.points[i]?.count ?? 0)}
                            </p>
                          ))}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>

          {/* X axis: a few labels so they never collide */}
          <div className="ml-10 mt-2 flex gap-px text-[11px] text-slate-400 sm:gap-1">
            {slots.map((slot, i) => {
              const labelled = i % labelEvery === 0;
              // On phones only every other label fits
              const phoneHidden = labelled && (i / labelEvery) % 2 === 1;
              return (
                // Labels may spill into the empty neighbouring slots, so they never wrap
                <span key={slot.key} className="flex min-w-0 flex-1 justify-center overflow-visible whitespace-nowrap">
                  {labelled && <span className={phoneHidden ? "max-sm:hidden" : undefined}>{slot.label}</span>}
                </span>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}

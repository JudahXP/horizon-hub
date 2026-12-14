"use client";

import React from "react";

export interface DailyPoint {
  date: string;
  count: number;
}

export function AnalyticsChart({ data, title }: { data: DailyPoint[]; title: string }) {
  const max = Math.max(...data.map((d) => d.count), 1);

  return (
    <div className="rounded-xl border border-[#E5E7EB] dark:border-[#272B36] bg-white dark:bg-[#14171D] p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-sm text-slate-900 dark:text-white">{title}</h3>
        <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
          Total: {data.reduce((s, d) => s + d.count, 0)}
        </span>
      </div>
      <div className="h-36 flex items-end gap-1.5">
        {data.map((pt) => {
          const pct = Math.max(6, Math.round((pt.count / max) * 100));
          return (
            <div key={pt.date} className="flex-1 flex flex-col items-center gap-1 group">
              <div className="w-full flex items-end justify-center h-28">
                <div
                  style={{ height: `${pct}%` }}
                  title={`${pt.date}: ${pt.count} downloads`}
                  className="w-full max-w-[28px] rounded-t-md bg-gradient-to-t from-[#EA580C] to-[#F97316] group-hover:from-[#F97316] group-hover:to-[#F59E0B] transition-all"
                />
              </div>
              <span className="text-[10px] font-mono text-slate-400 truncate max-w-full">
                {pt.date.slice(5)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

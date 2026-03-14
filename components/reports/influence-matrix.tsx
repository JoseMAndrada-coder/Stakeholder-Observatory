"use client";

import { cn } from "@/lib/utils";
import type { Stakeholder } from "@/types";
import Link from "next/link";
import { useState } from "react";

interface Props {
  stakeholders: Stakeholder[];
}

type Quadrant = "manage_closely" | "keep_satisfied" | "keep_informed" | "monitor";

const QUADRANT_CONFIG: Record<
  Quadrant,
  { label: string; description: string; color: string; bg: string }
> = {
  manage_closely: {
    label: "Manage Closely",
    description: "High influence, High interest",
    color: "text-indigo-700",
    bg: "bg-indigo-50/60",
  },
  keep_satisfied: {
    label: "Keep Satisfied",
    description: "High influence, Low interest",
    color: "text-amber-700",
    bg: "bg-amber-50/60",
  },
  keep_informed: {
    label: "Keep Informed",
    description: "Low influence, High interest",
    color: "text-emerald-700",
    bg: "bg-emerald-50/60",
  },
  monitor: {
    label: "Monitor",
    description: "Low influence, Low interest",
    color: "text-slate-600",
    bg: "bg-slate-50",
  },
};

function getQuadrant(
  influenceLevel: string,
  interestLevel: string
): Quadrant {
  const highInfluence =
    influenceLevel === "high" || influenceLevel === "critical";
  const highInterest = interestLevel === "high";

  if (highInfluence && highInterest) return "manage_closely";
  if (highInfluence && !highInterest) return "keep_satisfied";
  if (!highInfluence && highInterest) return "keep_informed";
  return "monitor";
}

const STANCE_DOT: Record<string, string> = {
  supporter: "bg-emerald-500",
  neutral: "bg-slate-400",
  blocker: "bg-red-500",
  unknown: "bg-slate-300",
};

export function InfluenceMatrix({ stakeholders }: Props) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const quadrants: Record<Quadrant, Stakeholder[]> = {
    manage_closely: [],
    keep_satisfied: [],
    keep_informed: [],
    monitor: [],
  };

  for (const s of stakeholders) {
    const q = getQuadrant(s.influenceLevel, s.interestLevel);
    quadrants[q].push(s);
  }

  return (
    <div className="space-y-4">
      {/* Legend */}
      <div className="flex items-center gap-4 text-xs text-slate-500">
        <span className="font-medium text-slate-700">Stance:</span>
        {["supporter", "neutral", "blocker", "unknown"].map((s) => (
          <span key={s} className="flex items-center gap-1.5">
            <span className={cn("w-2.5 h-2.5 rounded-full", STANCE_DOT[s])} />
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </span>
        ))}
      </div>

      {/* Matrix grid */}
      <div className="grid grid-cols-2 gap-4">
        {/* Top row: High influence */}
        <QuadrantPanel
          quadrant="keep_satisfied"
          stakeholders={quadrants.keep_satisfied}
          hoveredId={hoveredId}
          onHover={setHoveredId}
        />
        <QuadrantPanel
          quadrant="manage_closely"
          stakeholders={quadrants.manage_closely}
          hoveredId={hoveredId}
          onHover={setHoveredId}
        />
        {/* Bottom row: Low influence */}
        <QuadrantPanel
          quadrant="monitor"
          stakeholders={quadrants.monitor}
          hoveredId={hoveredId}
          onHover={setHoveredId}
        />
        <QuadrantPanel
          quadrant="keep_informed"
          stakeholders={quadrants.keep_informed}
          hoveredId={hoveredId}
          onHover={setHoveredId}
        />
      </div>

      {/* Axis labels */}
      <div className="flex justify-between text-xs text-slate-400 px-1">
        <span>← Low Interest</span>
        <span>High Interest →</span>
      </div>
    </div>
  );
}

function QuadrantPanel({
  quadrant,
  stakeholders,
  hoveredId,
  onHover,
}: {
  quadrant: Quadrant;
  stakeholders: Stakeholder[];
  hoveredId: string | null;
  onHover: (id: string | null) => void;
}) {
  const config = QUADRANT_CONFIG[quadrant];

  return (
    <div
      className={cn(
        "rounded-xl border border-slate-200 p-4 min-h-[160px]",
        config.bg
      )}
    >
      <div className="mb-3">
        <p className={cn("text-xs font-bold", config.color)}>{config.label}</p>
        <p className="text-xs text-slate-400">{config.description}</p>
      </div>
      {stakeholders.length === 0 ? (
        <p className="text-xs text-slate-300 italic">No stakeholders</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {stakeholders.map((s) => {
            const rag = s.latestHealthScore?.ragStatus ?? "red";
            const ragColors = {
              green: "ring-emerald-400",
              amber: "ring-amber-400",
              red: "ring-red-400",
            };
            return (
              <Link key={s.id} href={`/stakeholders/${s.id}`}>
                <div
                  className={cn(
                    "relative flex flex-col items-center group cursor-pointer"
                  )}
                  onMouseEnter={() => onHover(s.id)}
                  onMouseLeave={() => onHover(null)}
                >
                  {/* Avatar */}
                  <div
                    className={cn(
                      "w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white ring-2 transition-all",
                      "bg-slate-700",
                      ragColors[rag]
                    )}
                  >
                    {s.name.charAt(0)}
                    {/* Stance dot */}
                    <span
                      className={cn(
                        "absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white",
                        STANCE_DOT[s.stance]
                      )}
                    />
                  </div>

                  {/* Tooltip */}
                  {hoveredId === s.id && (
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-10 bg-slate-900 text-white text-xs rounded-lg px-3 py-2 whitespace-nowrap shadow-xl">
                      <p className="font-semibold">{s.name}</p>
                      <p className="text-slate-300">{s.title}</p>
                      <p className="text-slate-400 mt-0.5">
                        Score: {Math.round(s.latestHealthScore?.scoreNumeric ?? 0)}
                      </p>
                    </div>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

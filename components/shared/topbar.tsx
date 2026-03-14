"use client";

import { Bell, Search } from "lucide-react";
import { usePathname } from "next/navigation";

const pageLabels: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/stakeholders": "Stakeholders",
  "/groups": "Stakeholder Groups",
  "/initiatives": "Initiatives",
  "/warnings": "Warnings & Risks",
  "/recommendations": "Recommended Actions",
  "/reports": "Reports",
};

export function TopBar() {
  const pathname = usePathname();
  const baseRoute = "/" + (pathname.split("/")[1] ?? "");
  const label = pageLabels[baseRoute] ?? "Stakeholder Pulse";

  return (
    <header className="flex items-center justify-between h-14 px-6 bg-white border-b border-slate-200 shrink-0">
      <h1 className="text-base font-semibold text-slate-800">{label}</h1>
      <div className="flex items-center gap-3">
        <button className="flex items-center gap-2 px-3 py-1.5 text-sm text-slate-500 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors">
          <Search className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Quick search</span>
        </button>
        <button className="relative p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors">
          <Bell className="w-4.5 h-4.5 w-[18px] h-[18px]" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>
        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 text-xs font-semibold">
          SC
        </div>
      </div>
    </header>
  );
}

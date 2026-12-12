"use client";

// The account bar and section tabs across the top of the workspace.
import {
  Blocks,
  ChartLine,
  ChevronDown,
  CircleHelp,
  MousePointerSquareDashed,
  PanelsTopLeft,
  Search,
  Stamp,
  Users,
  Workflow,
} from "lucide-react";
import { useToast } from "@/components/ui/Toast";

const TABS = [
  { label: "Forms", icon: PanelsTopLeft },
  { label: "Contacts", icon: Users },
  { label: "Automations", icon: Workflow },
  { label: "Insights", icon: ChartLine },
  { label: "Pages", icon: MousePointerSquareDashed },
  { label: "Research Flow", icon: Search },
];

export function AccountBar() {
  const toast = useToast();
  const soon = (name: string) => () => toast(`${name} is coming soon`);

  return (
    <header className="flex h-14 items-center justify-between px-5">
      <button onClick={soon("Account switching")} className="flex items-center gap-2 text-sm">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#b8713d] text-white">D</span>
        <span className="hidden sm:inline">democreator</span>
        <ChevronDown size={14} />
      </button>
      <div className="flex items-center gap-3 text-sm font-medium">
        <button onClick={soon("Integrations")} className="hidden items-center gap-2 rounded-lg border border-[#3c323e] px-3 py-1.5 md:flex">
          <Blocks size={15} /> Integrations
        </button>
        <button onClick={soon("Brand kit")} className="hidden items-center gap-2 px-2 md:flex">
          <Stamp size={15} /> Brand kit
        </button>
        <button onClick={soon("Plans")} className="rounded-lg bg-[#177767] px-3 py-1.5 text-white">
          View plans
        </button>
        <button aria-label="Help" onClick={soon("Help")}>
          <CircleHelp size={18} />
        </button>
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f5d29c] text-xs">DC</span>
      </div>
    </header>
  );
}

export function SectionTabs() {
  const toast = useToast();

  return (
    <nav className="flex h-[3.75rem] shrink-0 items-center gap-2 overflow-x-auto border-b border-neutral-200 px-3">
      {TABS.map(({ label, icon: Icon }, index) => (
        <button
          key={label}
          onClick={() => index > 0 && toast(`${label} is coming soon`)}
          className={`relative flex shrink-0 items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium hover:bg-neutral-200/60 ${
            index === 0
              ? "bg-neutral-200/60 after:absolute after:inset-x-3 after:-bottom-[0.72rem] after:h-0.5 after:bg-[#3c323e]"
              : ""
          }`}
        >
          <Icon size={15} /> {label}
        </button>
      ))}
    </nav>
  );
}

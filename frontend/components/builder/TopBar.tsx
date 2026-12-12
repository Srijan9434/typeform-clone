"use client";

import { ChevronRight, CircleHelp, PanelsTopLeft, Send } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/components/ui/Toast";
import type { FormDetail } from "@/lib/types";

export type BuilderTab = "Content" | "Workflow" | "Connect";

interface TopBarProps {
  form: FormDetail;
  saveState: string;
  tab: BuilderTab;
  onTab: (tab: BuilderTab) => void;
  onRename: (title: string) => void;
  onShare: () => void;
  onPublish: () => void;
  onResults: () => void;
}

export function TopBar({ form, saveState, tab, onTab, onRename, onShare, onPublish, onResults }: TopBarProps) {
  const toast = useToast();
  const tabStyle = "border-t-4 px-3 py-4 text-sm font-medium";

  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-3 px-5">
      <div className="flex min-w-0 flex-1 items-center gap-2 text-sm">
        <Link href="/" className="flex items-center gap-2 text-neutral-500 hover:text-neutral-900">
          <PanelsTopLeft size={16} /> Forms
        </Link>
        <ChevronRight size={14} className="shrink-0 text-neutral-400" />
        <input
          key={form.title}
          defaultValue={form.title}
          aria-label="Form title"
          maxLength={200}
          onBlur={(e) => {
            const title = e.target.value.trim();
            if (title && title !== form.title) onRename(title);
            else e.target.value = form.title;
          }}
          onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
          className="min-w-0 rounded px-1 py-1 font-medium outline-none hover:bg-neutral-100 focus:bg-neutral-100"
        />
      </div>

      <nav className="hidden self-stretch sm:flex">
        {(["Content", "Workflow", "Connect"] as const).map((name) => (
          <button
            key={name}
            onClick={() => onTab(name)}
            className={`${tabStyle} ${tab === name ? "border-[#3c323e]" : "border-transparent text-neutral-500"}`}
          >
            {name}
          </button>
        ))}
        <button onClick={onResults} className={`${tabStyle} border-transparent text-neutral-500`}>
          Results
        </button>
      </nav>

      <div className="flex flex-1 items-center justify-end gap-3 text-sm font-medium">
        <span className="hidden text-xs font-normal text-neutral-400 lg:inline">{saveState}</span>
        <button onClick={onShare} className="flex items-center gap-2 rounded-lg border border-neutral-200 px-3 py-1.5">
          <Send size={14} /> Share
        </button>
        {form.status === "published" ? (
          <button onClick={() => toast("Plans are coming soon")} className="hidden rounded-lg bg-[#177767] px-3 py-1.5 text-white md:block">
            View plans
          </button>
        ) : (
          <button onClick={onPublish} className="rounded-lg bg-[#3c323e] px-3 py-1.5 text-white">
            Publish
          </button>
        )}
        <button aria-label="Help" onClick={() => toast("Help is coming soon")} className="hidden md:block">
          <CircleHelp size={18} />
        </button>
        <span className="hidden h-8 w-8 items-center justify-center rounded-full bg-[#f5d29c] text-xs md:flex">DC</span>
      </div>
    </header>
  );
}

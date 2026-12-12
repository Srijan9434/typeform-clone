"use client";

import { Folder, Mic, Plus, Search, SendHorizontal } from "lucide-react";
import { useToast } from "@/components/ui/Toast";

interface SidebarProps {
  search: string;
  onSearch: (value: string) => void;
  formCount: number;
  responseCount: number;
  onCreate: () => void;
}

export function Sidebar({ search, onSearch, formCount, responseCount, onCreate }: SidebarProps) {
  const toast = useToast();

  return (
    <aside className="hidden w-60 shrink-0 flex-col overflow-y-auto border-r border-neutral-200 md:flex">
      <div className="border-b border-neutral-200 p-4">
        <button onClick={onCreate} className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#3c323e] py-1.5 text-sm font-medium text-white">
          <Plus size={16} /> Create form
        </button>
      </div>

      <label className="flex items-center gap-3 border-b border-neutral-200 px-7 py-4">
        <Search size={15} />
        <input value={search} onChange={(e) => onSearch(e.target.value)} placeholder="Search" className="w-full bg-transparent text-sm outline-none" />
      </label>

      <div className="flex-1 p-4 text-sm">
        <div className="flex items-center justify-between pl-3">
          <span className="flex items-center gap-3 font-medium">
            <Folder size={15} /> Workspaces
          </span>
          <button
            aria-label="New workspace"
            onClick={() => toast("More workspaces are coming soon")}
            className="rounded-lg border border-neutral-200 bg-white p-1.5"
          >
            <Plus size={14} />
          </button>
        </div>
        <p className="mt-5 px-3 font-medium">Private</p>
        <div className="mt-3 flex justify-between rounded-lg bg-neutral-200/60 px-3 py-2 font-medium">
          My workspace <span className="font-normal text-neutral-500">{formCount}</span>
        </div>
      </div>

      <div className="border-t border-neutral-200 p-4 text-sm">
        <p>Responses collected</p>
        <p className="mt-1 text-lg">{responseCount}</p>
      </div>

      <div className="border-t border-neutral-200 p-3">
        <button
          onClick={() => toast("AI assistant is coming soon")}
          className="flex w-full items-center gap-2 rounded-lg border border-violet-200 bg-white px-3 py-2.5 text-sm text-neutral-500"
        >
          <Mic size={15} /> <span className="flex-1 text-left">Ask AI</span> <SendHorizontal size={15} />
        </button>
      </div>
    </aside>
  );
}

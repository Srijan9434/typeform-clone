"use client";

import Link from "next/link";
import type { FormDetail } from "@/lib/types";

interface TopBarProps {
  form: FormDetail;
  saveState: string;
  onRename: (title: string) => void;
  onShare: () => void;
  onPublish: () => void;
  onResults: () => void;
}

export function TopBar({ form, saveState, onRename, onShare, onPublish, onResults }: TopBarProps) {
  const tab = "border-b-2 px-3 py-4 text-sm";

  return (
    <header className="flex h-14 items-center justify-between gap-4 border-b border-neutral-200 bg-white px-4">
      <div className="flex min-w-0 flex-1 items-center gap-2 text-sm">
        <Link href="/" className="whitespace-nowrap text-neutral-500 hover:text-neutral-900">
          My workspace
        </Link>
        <span className="text-neutral-300">/</span>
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
          className="min-w-0 rounded px-2 py-1 font-medium outline-none hover:bg-neutral-100 focus:bg-neutral-100"
        />
      </div>

      <nav className="hidden sm:flex">
        <span className={`${tab} border-neutral-900 font-medium`}>Create</span>
        <button onClick={onShare} className={`${tab} border-transparent text-neutral-500`}>
          Share
        </button>
        <button onClick={onResults} className={`${tab} border-transparent text-neutral-500`}>
          Results
        </button>
      </nav>

      <div className="flex flex-1 items-center justify-end gap-3">
        <span className="hidden text-xs text-neutral-400 md:inline">{saveState}</span>
        <button
          onClick={form.status === "published" ? onShare : onPublish}
          className="rounded-lg bg-neutral-900 px-4 py-2 text-sm text-white hover:bg-neutral-700"
        >
          {form.status === "published" ? "Share" : "Publish"}
        </button>
      </div>
    </header>
  );
}

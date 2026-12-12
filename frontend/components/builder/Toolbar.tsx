"use client";

import { Accessibility, Languages, Monitor, Palette, Play, Plus, Settings, Smartphone, UserRound } from "lucide-react";
import { useToast } from "@/components/ui/Toast";

interface ToolbarProps {
  mobile: boolean;
  onAdd: () => void;
  onDesign: () => void;
  onMobile: () => void;
  onPreview: () => void;
}

export function Toolbar({ mobile, onAdd, onDesign, onMobile, onPreview }: ToolbarProps) {
  const toast = useToast();
  const icon = "rounded-lg p-2 hover:bg-neutral-200/70";
  const soon = (name: string) => () => toast(`${name} is coming soon`);

  return (
    <div className="flex h-[3.75rem] shrink-0 items-center gap-1 overflow-x-auto rounded-xl bg-[#f7f7f8] px-2 text-sm font-medium">
      <button onClick={onAdd} className="flex shrink-0 items-center gap-2 rounded-lg bg-[#3c323e] px-3 py-2 text-white">
        <Plus size={16} /> Add content
      </button>
      <button onClick={onDesign} className="ml-2 flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 hover:bg-neutral-200/70">
        <Palette size={16} /> Design
      </button>
      <span className="mx-1 h-6 border-l border-neutral-300" />
      <button aria-label={mobile ? "Desktop view" : "Mobile view"} onClick={onMobile} className={icon}>
        {mobile ? <Monitor size={17} /> : <Smartphone size={17} />}
      </button>
      <button aria-label="Preview" onClick={onPreview} className={icon}>
        <Play size={17} />
      </button>
      <span className="mx-1 h-6 border-l border-neutral-300" />
      <button aria-label="Accessibility" onClick={soon("Accessibility check")} className={icon}>
        <Accessibility size={17} />
      </button>
      <button aria-label="Translate" onClick={soon("Translation")} className={icon}>
        <Languages size={17} />
      </button>
      <button aria-label="Settings" onClick={onDesign} className={icon}>
        <Settings size={17} />
      </button>
      <button onClick={soon("Sync to contacts")} className="ml-auto hidden shrink-0 items-center gap-2 px-3 lg:flex">
        <UserRound size={16} /> Sync to contacts
      </button>
    </div>
  );
}

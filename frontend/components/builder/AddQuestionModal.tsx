"use client";

// The "Add content" picker. Types we have not built yet are marked "soon".
import { CreditCard, FileUp, type LucideIcon, Search, SquareCheck, Video, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useToast } from "@/components/ui/Toast";
import { QUESTION_TYPES } from "@/lib/questionTypes";
import type { QuestionType } from "@/lib/types";

type Item = QuestionType | [label: string, icon: LucideIcon, color: string];

// "welcome" is a screen rather than a question, so it is handled on its own.
const WELCOME: Item = ["Welcome Screen", SquareCheck, "bg-neutral-200"];

const GROUPS: { title: string; items: Item[] }[] = [
  { title: "Contact info", items: ["contact_info", "email", "phone", "address", "website"] },
  { title: "Choice", items: ["multiple_choice", "dropdown", "picture_choice", "yes_no", "legal", "checkbox"] },
  { title: "Rating & ranking", items: ["nps", "opinion_scale", "rating", "ranking", "matrix"] },
  { title: "Text & Video", items: ["long_text", "short_text", ["Video and Audio", Video, "bg-sky-200"]] },
  { title: "Other", items: ["number", "date", "signature", ["Payment", CreditCard, "bg-amber-200"], ["File Upload", FileUp, "bg-amber-200"]] },
  { title: "Screens", items: [WELCOME, "statement"] },
];

interface AddQuestionModalProps {
  onClose: () => void;
  onAdd: (type: QuestionType) => void;
  onWelcome: () => void;
}

export function AddQuestionModal({ onClose, onAdd, onWelcome }: AddQuestionModalProps) {
  const toast = useToast();
  const [search, setSearch] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const labelOf = (item: Item) => (typeof item === "string" ? QUESTION_TYPES[item].label : item[0]);
  const soon = (name: string) => () => toast(`${name} is coming soon`);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-label="Add content" className="flex max-h-full w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-[#f7f7f8]">
        <div className="flex items-center gap-2 p-3 text-sm font-medium">
          <span className="rounded-xl border-2 border-[#3c323e] px-4 py-2">Add form elements</span>
          <button onClick={soon("Importing questions")} className="px-3 text-neutral-500">Import questions</button>
          <button onClick={soon("Creating with AI")} className="px-3 text-neutral-500">Create with AI</button>
          <button aria-label="Close" onClick={onClose} className="ml-auto p-2">
            <X size={18} />
          </button>
        </div>
        <div className="flex min-h-0 flex-col gap-6 overflow-y-auto rounded-2xl bg-white p-6 md:flex-row">
          <div className="shrink-0 text-sm md:w-60">
            <label className="flex items-center gap-2 rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2">
              <Search size={15} />
              <input autoFocus value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search form elements" className="w-full bg-transparent outline-none" />
            </label>
            <p className="mt-5 px-2 font-medium">Connect to apps</p>
            <button onClick={soon("Integrations")} className="mt-2 w-full rounded-lg border border-neutral-200 px-3 py-2 text-left text-neutral-500">
              Browse all apps
            </button>
          </div>
          <div className="grid flex-1 grid-cols-2 gap-x-4 gap-y-6 lg:grid-cols-3">
            {GROUPS.map((group) => (
              <div key={group.title}>
                <p className="mb-2 text-sm font-medium">{group.title}</p>
                {group.items
                  .filter((item) => labelOf(item).toLowerCase().includes(search.toLowerCase()))
                  .map((item) => {
                    const ready = typeof item === "string" || item === WELCOME;
                    const Icon = typeof item === "string" ? QUESTION_TYPES[item].icon : item[1];
                    const color = typeof item === "string" ? QUESTION_TYPES[item].color : item[2];
                    return (
                      <button
                        key={labelOf(item)}
                        onClick={typeof item === "string" ? () => onAdd(item) : item === WELCOME ? onWelcome : soon(labelOf(item))}
                        className="flex w-full items-center gap-3 rounded-lg p-1.5 text-left text-sm hover:bg-neutral-100"
                      >
                        <span className={`rounded-md p-1.5 ${color}`}>
                          <Icon size={15} />
                        </span>
                        <span className={ready ? "" : "text-neutral-400"}>{labelOf(item)}</span>
                        {!ready && <span className="ml-auto text-[10px] text-neutral-400">soon</span>}
                      </button>
                    );
                  })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

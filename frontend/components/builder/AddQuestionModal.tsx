"use client";

// The "Add content" picker. Types we have not built yet are marked "soon".
import {
  Calendar, ChartNoAxesColumn, CreditCard, FileUp, Gauge, Image as ImageIcon, Link2, ListOrdered,
  type LucideIcon, MapPin, Phone, Quote, Scale, Search, Signature, SquareCheck, Table, UserRound,
  Video, X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useToast } from "@/components/ui/Toast";
import { QUESTION_TYPES } from "@/lib/questionTypes";
import type { QuestionType } from "@/lib/types";

type Item = QuestionType | [label: string, icon: LucideIcon, color: string];

const PINK = "bg-pink-200";
const VIOLET = "bg-violet-200";
const GREEN = "bg-emerald-200";
const GRAY = "bg-neutral-200";

const GROUPS: { title: string; items: Item[] }[] = [
  { title: "Contact info", items: [["Contact Info", UserRound, PINK], "email", ["Phone Number", Phone, PINK], ["Address", MapPin, PINK], ["Website", Link2, PINK]] },
  { title: "Choice", items: ["multiple_choice", "dropdown", ["Picture Choice", ImageIcon, VIOLET], "yes_no", ["Legal", Scale, VIOLET], ["Checkbox", SquareCheck, VIOLET]] },
  { title: "Rating & ranking", items: [["Net Promoter Score", Gauge, GREEN], ["Opinion Scale", ChartNoAxesColumn, GREEN], "rating", ["Ranking", ListOrdered, GREEN], ["Matrix", Table, GREEN]] },
  { title: "Text & Video", items: ["long_text", "short_text", ["Video and Audio", Video, "bg-sky-200"]] },
  { title: "Other", items: ["number", ["Date", Calendar, "bg-amber-200"], ["Signature", Signature, "bg-amber-200"], ["Payment", CreditCard, "bg-amber-200"], ["File Upload", FileUp, "bg-amber-200"]] },
  { title: "Screens", items: [["Welcome Screen", SquareCheck, GRAY], ["Statement", Quote, GRAY]] },
];

export function AddQuestionModal({ onClose, onAdd }: { onClose: () => void; onAdd: (type: QuestionType) => void }) {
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
                    const ready = typeof item === "string";
                    const Icon = ready ? QUESTION_TYPES[item].icon : item[1];
                    const color = ready ? QUESTION_TYPES[item].color : item[2];
                    return (
                      <button
                        key={labelOf(item)}
                        onClick={ready ? () => onAdd(item) : soon(labelOf(item))}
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

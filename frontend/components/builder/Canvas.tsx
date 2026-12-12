"use client";

// The middle area: a live preview of one question, edited in place.
import { Check, ChevronDown, Plus, Star, X } from "lucide-react";
import { hasOptions, newId } from "@/lib/questionTypes";
import type { Question } from "@/lib/types";

interface CanvasProps {
  question: Question;
  number: number;
  onChange: (question: Question) => void;
}

export function Canvas({ question, number, onChange }: CanvasProps) {
  const set = (changes: Partial<Question>) => onChange({ ...question, ...changes });

  return (
    <div className="w-full max-w-xl px-8">
      <div className="flex gap-3">
        <span className="mt-1 h-fit rounded bg-[#262627] px-1.5 text-xs text-white">{number}</span>
        <div className="min-w-0 flex-1">
          <textarea
            value={question.title}
            onChange={(e) => set({ title: e.target.value })}
            placeholder="Your question here."
            rows={1}
            className="w-full resize-none text-2xl outline-none [field-sizing:content]"
          />
          {question.required && <span className="text-red-500">*</span>}
          <input
            value={question.description}
            onChange={(e) => set({ description: e.target.value })}
            placeholder="Description (optional)"
            className="w-full text-base italic text-neutral-500 outline-none"
          />
          <div className="mt-8">
            {hasOptions(question.type) ? (
              <OptionEditor question={question} onChange={set} />
            ) : (
              <AnswerPreview question={question} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function OptionEditor({ question, onChange }: { question: Question; onChange: (changes: Partial<Question>) => void }) {
  const { options } = question;

  return (
    <div className="space-y-2">
      {question.type === "dropdown" && (
        <p className="flex justify-between border-b border-neutral-400 pb-1 text-xl text-neutral-400">
          Type or select an option <ChevronDown />
        </p>
      )}
      {options.map((option, index) => (
        <div key={option.id} className="group flex w-72 items-center gap-2 rounded-md border border-neutral-400 bg-white px-2 py-1.5">
          <span className="flex h-6 w-6 items-center justify-center rounded border border-neutral-400 bg-white text-xs">
            {String.fromCharCode(65 + (index % 26))}
          </span>
          <input
            value={option.label}
            maxLength={500}
            onChange={(e) =>
              onChange({ options: options.map((o) => (o.id === option.id ? { ...o, label: e.target.value } : o)) })
            }
            placeholder={`Choice ${index + 1}`}
            className="min-w-0 flex-1 bg-transparent outline-none"
          />
          {options.length > 1 && (
            <button aria-label="Remove choice" onClick={() => onChange({ options: options.filter((o) => o.id !== option.id) })}>
              <X size={14} />
            </button>
          )}
        </div>
      ))}
      <button
        onClick={() => onChange({ options: [...options, { id: newId(), label: "" }] })}
        className="flex items-center gap-1 text-sm text-neutral-700 underline"
      >
        <Plus size={14} /> Add choice
      </button>
    </div>
  );
}

function AnswerPreview({ question }: { question: Question }) {
  if (question.type === "rating") {
    const max = Number(question.settings.max ?? 5);
    return (
      <div className="flex flex-wrap gap-2 text-neutral-400">
        {Array.from({ length: max }, (_, i) => (
          <span key={i} className="flex flex-col items-center text-xs">
            <Star size={36} strokeWidth={1} /> {i + 1}
          </span>
        ))}
      </div>
    );
  }

  if (question.type === "yes_no") {
    return (
      <div className="w-40 space-y-2">
        {["Yes", "No"].map((label) => (
          <div key={label} className="flex items-center gap-2 rounded-md border border-neutral-400 bg-white px-2 py-1.5">
            <span className="flex h-6 w-6 items-center justify-center rounded border border-neutral-400 bg-white text-xs">
              {label[0]}
            </span>
            {label}
          </div>
        ))}
      </div>
    );
  }

  const placeholder = question.type === "email" ? "name@example.com" : "Type your answer here...";
  return (
    <>
      <p className="border-b border-neutral-400 pb-1 text-2xl text-neutral-400">{placeholder}</p>
      <span className="mt-4 inline-flex items-center gap-1 rounded bg-[#3c323e] px-3 py-1.5 font-medium text-white">
        OK <Check size={16} />
      </span>
    </>
  );
}

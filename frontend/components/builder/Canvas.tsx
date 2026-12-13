"use client";

// The middle area: a live preview of one question, edited in place.
import { Check, ChevronDown, Plus, Star, X } from "lucide-react";
import { FIELDS, hasOptions, newId, scaleOf } from "@/lib/questionTypes";
import type { Question } from "@/lib/types";

interface CanvasProps {
  question: Question;
  number: number;
  onChange: (question: Question) => void;
}

interface EditorProps {
  question: Question;
  onChange: (changes: Partial<Question>) => void;
}

const boxed = "rounded-md border border-(--accent)/40 px-2 py-1.5";
const keyBox = "flex h-6 w-6 shrink-0 items-center justify-center rounded border border-(--accent)/40 text-xs";

export function Canvas({ question, number, onChange }: CanvasProps) {
  const set = (changes: Partial<Question>) => onChange({ ...question, ...changes });
  const { type } = question;

  return (
    <div className="my-auto w-full max-w-xl px-8 py-6">
      <div className="flex gap-3">
        <span className="mt-1 h-fit rounded bg-(--fg) px-1.5 text-xs text-(--bg)">{number}</span>
        <div className="min-w-0 flex-1">
          <textarea
            value={question.title}
            onChange={(e) => set({ title: e.target.value })}
            placeholder="Your question here."
            rows={1}
            className="w-full resize-none bg-transparent text-2xl outline-none [field-sizing:content]"
          />
          {question.required && type !== "statement" && <span className="text-red-500">*</span>}
          <input
            value={question.description}
            onChange={(e) => set({ description: e.target.value })}
            placeholder="Description (optional)"
            className="w-full bg-transparent text-base italic opacity-70 outline-none"
          />
          <div className="mt-8">
            {hasOptions(type) ? <OptionEditor question={question} onChange={set} /> : <AnswerPreview question={question} />}
            {type === "matrix" && <ColumnEditor question={question} onChange={set} />}
          </div>
        </div>
      </div>
    </div>
  );
}

function OptionEditor({ question, onChange }: EditorProps) {
  const { options, type } = question;
  const images = (question.settings.images ?? {}) as Record<string, string>;
  const noun = type === "matrix" ? "Row" : "Choice";

  return (
    <div className="space-y-2">
      {type === "dropdown" && (
        <p className="flex justify-between border-b border-(--accent)/40 pb-1 text-xl opacity-50">
          Type or select an option <ChevronDown />
        </p>
      )}
      {options.map((option, index) => (
        <div key={option.id} className={`flex w-80 max-w-full items-center gap-2 ${boxed}`}>
          <span className={keyBox}>{String.fromCharCode(65 + (index % 26))}</span>
          <input
            value={option.label}
            maxLength={500}
            onChange={(e) => onChange({ options: options.map((o) => (o.id === option.id ? { ...o, label: e.target.value } : o)) })}
            placeholder={`${noun} ${index + 1}`}
            className="min-w-0 flex-1 bg-transparent outline-none"
          />
          {type === "picture_choice" && (
            <>
              {images[option.id] && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={images[option.id]} alt="" className="h-8 w-10 rounded object-cover" />
              )}
              <input
                aria-label={`Image link for choice ${index + 1}`}
                value={images[option.id] ?? ""}
                onChange={(e) => onChange({ settings: { ...question.settings, images: { ...images, [option.id]: e.target.value } } })}
                placeholder="Image URL"
                className="w-24 rounded border border-(--accent)/20 bg-transparent px-1 text-xs outline-none"
              />
            </>
          )}
          {options.length > 1 && (
            <button aria-label="Remove choice" onClick={() => onChange({ options: options.filter((o) => o.id !== option.id) })}>
              <X size={14} />
            </button>
          )}
        </div>
      ))}
      <button onClick={() => onChange({ options: [...options, { id: newId(), label: "" }] })} className="flex items-center gap-1 text-sm underline">
        <Plus size={14} /> Add {noun.toLowerCase()}
      </button>
    </div>
  );
}

function ColumnEditor({ question, onChange }: EditorProps) {
  const columns = (question.settings.columns ?? []) as string[];
  const save = (next: string[]) => onChange({ settings: { ...question.settings, columns: next } });

  return (
    <div className="mt-6">
      <p className="mb-2 text-sm font-medium">Columns</p>
      <div className="flex flex-wrap items-center gap-2">
        {columns.map((column, index) => (
          <span key={index} className={`flex items-center gap-1 ${boxed}`}>
            <input
              aria-label={`Column ${index + 1}`}
              value={column}
              maxLength={100}
              onChange={(e) => save(columns.map((c, i) => (i === index ? e.target.value : c)))}
              className="w-20 bg-transparent outline-none"
            />
            {columns.length > 1 && (
              <button aria-label="Remove column" onClick={() => save(columns.filter((_, i) => i !== index))}>
                <X size={14} />
              </button>
            )}
          </span>
        ))}
        <button onClick={() => save([...columns, `Column ${columns.length + 1}`])} className="flex items-center gap-1 text-sm underline">
          <Plus size={14} /> Add column
        </button>
      </div>
    </div>
  );
}

function OkButton({ label = "OK" }: { label?: string }) {
  return (
    <span className="mt-4 inline-flex items-center gap-1 rounded bg-(--accent) px-3 py-1.5 font-medium text-(--on-accent)">
      {label} <Check size={16} />
    </span>
  );
}

function AnswerPreview({ question }: { question: Question }) {
  const { type } = question;

  if (type === "statement") return <OkButton label="Continue" />;

  if (type === "rating") {
    return (
      <div className="flex flex-wrap gap-2 text-(--accent)">
        {scaleOf(question).map((n) => (
          <span key={n} className="flex flex-col items-center text-xs">
            <Star size={36} strokeWidth={1} /> {n}
          </span>
        ))}
      </div>
    );
  }

  if (type === "opinion_scale" || type === "nps") {
    return (
      <div className="flex flex-wrap gap-1">
        {scaleOf(question).map((n) => (
          <span key={n} className="flex h-10 w-9 items-center justify-center rounded-md border border-(--accent)/40">
            {n}
          </span>
        ))}
      </div>
    );
  }

  if (type === "yes_no" || type === "legal") {
    const labels = type === "yes_no" ? ["Yes", "No"] : ["I accept", "I don't accept"];
    return (
      <div className="w-52 space-y-2">
        {labels.map((label, i) => (
          <div key={label} className={`flex items-center gap-2 ${boxed}`}>
            <span className={keyBox}>{"YN"[i]}</span>
            {label}
          </div>
        ))}
      </div>
    );
  }

  const fields = FIELDS[type];
  if (fields) {
    return (
      <div className="space-y-3">
        {fields.map(([name]) => (
          <div key={name}>
            <p className="text-sm">{name}</p>
            <div className="h-6 border-b border-(--accent)/40" />
          </div>
        ))}
        <OkButton />
      </div>
    );
  }

  const placeholders: Record<string, string> = {
    email: "name@example.com",
    phone: "+91 90000 00000",
    website: "https://",
    date: "DD / MM / YYYY",
    signature: "Type your full name to sign",
  };
  return (
    <>
      <p className="border-b border-(--accent)/40 pb-1 text-2xl text-(--accent)/50">{placeholders[type] ?? "Type your answer here..."}</p>
      <OkButton />
    </>
  );
}

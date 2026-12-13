"use client";

// The control for answering one question.
import { Check, Star } from "lucide-react";
import { useState } from "react";
import { getPair, lines, setPair, toggleLine } from "@/lib/answers";
import { FIELDS, scaleOf } from "@/lib/questionTypes";
import type { Question } from "@/lib/types";

interface AnswerInputProps {
  question: Question;
  value: string;
  onType: (value: string) => void; // while typing
  onPick: (value: string) => void; // a final choice, which moves on
}

const underline =
  "w-full border-b border-(--accent)/40 bg-transparent pb-2 text-2xl text-(--accent) outline-none placeholder:text-(--accent)/40 focus:border-b-2 focus:border-(--accent)";

const tile = (selected: boolean) =>
  `border text-(--accent) hover:bg-(--accent)/20 ${
    selected ? "border-(--accent) bg-(--accent)/20 ring-1 ring-(--accent)" : "border-(--accent)/50 bg-(--accent)/10"
  }`;

const letterOf = (index: number) => String.fromCharCode(65 + (index % 26));

export function AnswerInput(props: AnswerInputProps) {
  const { question, value, onType, onPick } = props;
  const { type } = question;
  const options = question.options.filter((o) => o.label);
  const labels = options.map((o) => o.label);

  if (type === "statement") return null;
  if (type === "dropdown") return <Dropdown {...props} />;
  if (FIELDS[type]) return <FieldGroup {...props} />;

  if (type === "multiple_choice" || type === "yes_no" || type === "legal") {
    const choices = type === "yes_no" ? ["Yes", "No"] : type === "legal" ? ["I accept", "I don't accept"] : labels;
    return (
      <div className="flex w-full max-w-sm flex-col gap-2">
        {choices.map((label, index) => (
          <Choice
            key={index}
            letter={type === "yes_no" ? label[0] : type === "legal" ? "YN"[index] : letterOf(index)}
            label={label}
            selected={value === label}
            onClick={() => onPick(label)}
          />
        ))}
      </div>
    );
  }

  if (type === "checkbox") {
    return (
      <div className="flex w-full max-w-sm flex-col gap-2">
        <p className="text-sm opacity-70">Choose as many as you like</p>
        {labels.map((label, index) => (
          <Choice
            key={index}
            multi
            letter={letterOf(index)}
            label={label}
            selected={lines(value).includes(label)}
            onClick={() => onType(toggleLine(value, label))}
          />
        ))}
      </div>
    );
  }

  if (type === "ranking") {
    const ranked = lines(value);
    return (
      <div className="flex w-full max-w-sm flex-col gap-2">
        <p className="text-sm opacity-70">Click in order, best first. Click again to remove.</p>
        {labels.map((label, index) => (
          <Choice
            key={index}
            multi
            letter={ranked.includes(label) ? String(ranked.indexOf(label) + 1) : letterOf(index)}
            label={label}
            selected={ranked.includes(label)}
            onClick={() => onType(toggleLine(value, label))}
          />
        ))}
      </div>
    );
  }

  if (type === "picture_choice") {
    const images = (question.settings.images ?? {}) as Record<string, string>;
    return (
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {options.map((option, index) => (
          <button
            key={option.id}
            aria-pressed={value === option.label}
            onClick={() => onPick(option.label)}
            className={`rounded-lg p-2 text-left ${tile(value === option.label)}`}
          >
            {images[option.id] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={images[option.id]} alt={option.label} className="aspect-[4/3] w-full rounded object-cover" />
            ) : (
              <span className="flex aspect-[4/3] w-full items-center justify-center rounded bg-(--accent)/10 text-4xl">
                {option.label[0]}
              </span>
            )}
            <span className="mt-2 flex items-center gap-2">
              <Key>{letterOf(index)}</Key> {option.label}
            </span>
          </button>
        ))}
      </div>
    );
  }

  if (type === "rating") {
    const max = scaleOf(question).length;
    return (
      <div className="flex flex-wrap gap-2">
        {scaleOf(question).map((n) => (
          <button
            key={n}
            aria-label={`${n} out of ${max}`}
            onClick={() => onPick(String(n))}
            className="flex flex-col items-center text-(--accent) transition hover:scale-110"
          >
            <Star size={44} strokeWidth={1} fill="currentColor" fillOpacity={n <= Number(value) ? 1 : 0.08} />
            {n}
          </button>
        ))}
      </div>
    );
  }

  if (type === "opinion_scale" || type === "nps") {
    return (
      <div className="w-fit max-w-full">
        <div className="flex flex-wrap gap-2">
          {scaleOf(question).map((n) => (
            <button
              key={n}
              aria-pressed={value === String(n)}
              onClick={() => onPick(String(n))}
              className={`h-12 w-11 rounded-md text-lg ${tile(value === String(n))}`}
            >
              {n}
            </button>
          ))}
        </div>
        {type === "nps" && (
          <p className="mt-2 flex justify-between text-xs opacity-70">
            <span>Not at all likely</span>
            <span>Extremely likely</span>
          </p>
        )}
      </div>
    );
  }

  if (type === "matrix") {
    const columns = ((question.settings.columns ?? []) as string[]).filter(Boolean);
    return (
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr>
              <td />
              {columns.map((c, i) => (
                <th key={i} className="px-3 pb-2 text-sm font-normal">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {labels.map((row, i) => (
              <tr key={i} className="border-t border-(--accent)/20">
                <th className="py-3 pr-3 text-left font-normal">{row}</th>
                {columns.map((c, j) => (
                  <td key={j} className="text-center">
                    <input
                      type="radio"
                      name={`${question.id}-${i}`}
                      aria-label={`${row}: ${c}`}
                      checked={getPair(value, row) === c}
                      onChange={() => onType(setPair(value, labels, row, c))}
                      className="h-5 w-5 accent-(--accent)"
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (type === "long_text") {
    return (
      <>
        <textarea
          autoFocus
          rows={1}
          aria-label={question.title}
          value={value}
          onChange={(e) => onType(e.target.value)}
          placeholder="Type your answer here..."
          className={`${underline} resize-none [field-sizing:content]`}
        />
        <p className="mt-2 text-xs text-(--accent)">Shift + Enter for a new line</p>
      </>
    );
  }

  const placeholders: Record<string, string> = {
    email: "name@example.com",
    phone: "+91 90000 00000",
    website: "https://",
    signature: "Type your full name to sign",
  };
  const modes = { number: "decimal", email: "email", phone: "tel", website: "url" } as const;

  return (
    <input
      autoFocus
      type={type === "date" ? "date" : "text"}
      aria-label={question.title}
      value={value}
      onChange={(e) => onType(e.target.value)}
      inputMode={modes[type as keyof typeof modes] ?? "text"}
      placeholder={placeholders[type] ?? "Type your answer here..."}
      style={type === "signature" ? { fontFamily: "'Segoe Script', 'Brush Script MT', cursive" } : undefined}
      className={underline}
    />
  );
}

/** Contact Info and Address: several small boxes. */
function FieldGroup({ question, value, onType }: AnswerInputProps) {
  const fields = FIELDS[question.type] ?? [];
  const keys = fields.map(([name]) => name);

  return (
    <div className="space-y-4">
      {fields.map(([name, needed], index) => (
        <label key={name} className="block">
          <span className="text-sm">
            {name}
            {question.required && needed && <span className="text-red-500"> *</span>}
          </span>
          <input
            autoFocus={index === 0}
            value={getPair(value, name)}
            maxLength={200}
            onChange={(e) => onType(setPair(value, keys, name, e.target.value))}
            className={underline.replace("text-2xl", "text-xl")}
          />
        </label>
      ))}
    </div>
  );
}

function Key({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded border border-(--accent)/50 bg-(--bg) text-xs">
      {children}
    </span>
  );
}

interface ChoiceProps {
  letter: string;
  label: string;
  selected: boolean;
  multi?: boolean; // more than one can be chosen
  active?: boolean;
  onClick: () => void;
}

function Choice(props: ChoiceProps) {
  return (
    <button
      onClick={props.onClick}
      aria-pressed={props.selected}
      data-multi={props.multi || undefined}
      className={`flex items-center gap-3 rounded-md px-3 py-2 text-left text-lg ${tile(props.selected)} ${
        props.active ? "ring-2 ring-(--accent)/60" : ""
      }`}
    >
      {props.letter && <Key>{props.letter}</Key>}
      <span className="flex-1">{props.label}</span>
      {props.selected && <Check size={18} />}
    </button>
  );
}

/** Type to filter, arrows to move, Enter to choose. */
function Dropdown({ question, value, onType, onPick }: AnswerInputProps) {
  const [search, setSearch] = useState(value);
  const [active, setActive] = useState(0);
  const matches = question.options.filter((o) => value === search || o.label.toLowerCase().includes(search.toLowerCase()));

  return (
    <div data-dropdown>
      <input
        autoFocus
        aria-label={question.title}
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setActive(0);
          onType("");
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") setActive(Math.min(active + 1, matches.length - 1));
          else if (e.key === "ArrowUp") setActive(Math.max(active - 1, 0));
          else if (e.key === "Enter" && !value && search && matches[active]) {
            e.stopPropagation();
            setSearch(matches[active].label);
            onPick(matches[active].label);
          } else return;
          e.preventDefault();
        }}
        placeholder="Type or select an option"
        className={underline}
      />
      <div className="mt-3 flex max-h-52 flex-col gap-1 overflow-y-auto p-1">
        {matches.map((option, index) => (
          <Choice
            key={option.id}
            letter=""
            label={option.label}
            selected={value === option.label}
            active={!value && Boolean(search) && index === active}
            onClick={() => {
              setSearch(option.label);
              onPick(option.label);
            }}
          />
        ))}
        {matches.length === 0 && <p className="opacity-60">No suggestions found</p>}
      </div>
    </div>
  );
}

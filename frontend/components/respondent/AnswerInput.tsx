"use client";

// The control for answering one question.
import { Check, Star } from "lucide-react";
import { useState } from "react";
import type { Question } from "@/lib/types";

interface AnswerInputProps {
  question: Question;
  value: string;
  onType: (value: string) => void; // while typing
  onPick: (value: string) => void; // a final choice, which moves on
}

const underline =
  "w-full border-b border-blue-300 bg-transparent pb-2 text-2xl text-blue-800 outline-none placeholder:text-blue-300 focus:border-b-2 focus:border-blue-700";

export function AnswerInput(props: AnswerInputProps) {
  const { question, value, onType, onPick } = props;

  if (question.type === "multiple_choice" || question.type === "yes_no") {
    const labels = question.type === "yes_no" ? ["Yes", "No"] : question.options.map((o) => o.label);
    return (
      <div className="flex w-full max-w-sm flex-col gap-2">
        {labels.map((label, index) => (
          <Choice
            key={index}
            letter={question.type === "yes_no" ? label[0] : String.fromCharCode(65 + index)}
            label={label}
            selected={value === label}
            onClick={() => onPick(label)}
          />
        ))}
      </div>
    );
  }

  if (question.type === "dropdown") return <Dropdown {...props} />;

  if (question.type === "rating") {
    const max = Number(question.settings.max ?? 5);
    return (
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: max }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            aria-label={`${n} out of ${max}`}
            onClick={() => onPick(String(n))}
            className="flex flex-col items-center text-blue-700 transition hover:scale-110"
          >
            <Star size={44} strokeWidth={1} className={n <= Number(value) ? "fill-blue-700" : "fill-blue-50"} />
            {n}
          </button>
        ))}
      </div>
    );
  }

  if (question.type === "long_text") {
    return (
      <>
        <textarea
          autoFocus
          rows={1}
          value={value}
          onChange={(e) => onType(e.target.value)}
          placeholder="Type your answer here..."
          className={`${underline} resize-none [field-sizing:content]`}
        />
        <p className="mt-2 text-xs text-blue-700">Shift + Enter for a new line</p>
      </>
    );
  }

  return (
    <input
      autoFocus
      value={value}
      onChange={(e) => onType(e.target.value)}
      inputMode={question.type === "number" ? "decimal" : question.type === "email" ? "email" : "text"}
      placeholder={question.type === "email" ? "name@example.com" : "Type your answer here..."}
      className={underline}
    />
  );
}

function Choice(props: { letter: string; label: string; selected: boolean; active?: boolean; onClick: () => void }) {
  return (
    <button
      onClick={props.onClick}
      className={`flex items-center gap-3 rounded-md border px-3 py-2 text-left text-lg text-blue-800 hover:bg-blue-100 ${
        props.selected ? "border-2 border-blue-700 bg-blue-100" : "border-blue-300 bg-blue-50"
      } ${props.active ? "ring-2 ring-blue-400" : ""}`}
    >
      {props.letter && (
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded border border-blue-300 bg-white text-xs">
          {props.letter}
        </span>
      )}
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
        {matches.length === 0 && <p className="text-blue-400">No suggestions found</p>}
      </div>
    </div>
  );
}

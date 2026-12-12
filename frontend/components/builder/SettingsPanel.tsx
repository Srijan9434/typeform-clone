"use client";

// The right sidebar: settings for the selected question.
import { QUESTION_TYPES, hasOptions, newId } from "@/lib/questionTypes";
import type { Question, QuestionType } from "@/lib/types";

export function SettingsPanel({ question, onChange }: { question: Question; onChange: (q: Question) => void }) {
  function changeType(type: QuestionType) {
    let options = hasOptions(type) ? question.options : [];
    if (hasOptions(type) && options.length === 0) options = [{ id: newId(), label: "" }];
    onChange({ ...question, type, options, settings: type === "rating" ? { max: 5 } : {} });
  }

  return (
    <div className="space-y-6 text-sm">
      <label className="block">
        <span className="mb-1 block font-medium">Question type</span>
        <select
          value={question.type}
          onChange={(e) => changeType(e.target.value as QuestionType)}
          className="w-full rounded-lg border border-neutral-300 bg-white px-2 py-2"
        >
          {Object.entries(QUESTION_TYPES).map(([type, { label }]) => (
            <option key={type} value={type}>
              {label}
            </option>
          ))}
        </select>
      </label>

      <label className="flex cursor-pointer items-center justify-between">
        Required
        <input
          type="checkbox"
          role="switch"
          checked={question.required}
          onChange={(e) => onChange({ ...question, required: e.target.checked })}
          className="relative h-5 w-9 cursor-pointer appearance-none rounded-full bg-neutral-300 transition after:absolute after:left-0.5 after:top-0.5 after:h-4 after:w-4 after:rounded-full after:bg-white after:transition-transform checked:bg-neutral-900 checked:after:translate-x-4"
        />
      </label>

      {question.type === "rating" && (
        <label className="flex items-center justify-between">
          Scale
          <select
            value={Number(question.settings.max ?? 5)}
            onChange={(e) => onChange({ ...question, settings: { ...question.settings, max: Number(e.target.value) } })}
            className="rounded-lg border border-neutral-300 bg-white px-2 py-1"
          >
            {[3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
      )}
    </div>
  );
}

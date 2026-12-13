"use client";

// The right sidebar: settings for the selected question.
import { Plus, Type, Video } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import { QUESTION_TYPES, defaultSettings, hasOptions, newId } from "@/lib/questionTypes";
import type { Question, QuestionType } from "@/lib/types";

export function SettingsPanel({ question, onChange }: { question: Question; onChange: (q: Question) => void }) {
  const toast = useToast();
  const box = "rounded-xl bg-[#f7f7f8] p-4";
  const soon = (name: string) => () => toast(`${name} is coming soon`);

  function changeType(type: QuestionType) {
    let options = hasOptions(type) ? question.options : [];
    if (hasOptions(type) && options.length === 0) options = [{ id: newId(), label: "" }];
    onChange({ ...question, type, options, settings: defaultSettings(type) });
  }

  const addRow = (name: string) => (
    <button onClick={soon(name)} className="flex w-full items-center justify-between">
      {name}
      <span className="rounded-lg border border-neutral-200 bg-white p-1.5">
        <Plus size={14} />
      </span>
    </button>
  );

  return (
    <div className="space-y-3 text-sm font-medium">
      <div className={box}>
        <p>Question</p>
        <div className="mt-3 flex rounded-lg bg-neutral-200/60 p-0.5">
          <span className="flex flex-1 items-center justify-center gap-2 rounded-md bg-white py-1.5 shadow-sm">
            <Type size={14} /> Text
          </span>
          <button onClick={soon("Video questions")} className="flex flex-1 items-center justify-center gap-2 text-neutral-500">
            <Video size={14} /> Video
          </button>
        </div>
      </div>

      <div className={`${box} space-y-4`}>
        <p>Answer</p>
        <select
          aria-label="Question type"
          value={question.type}
          onChange={(e) => changeType(e.target.value as QuestionType)}
          className="w-full rounded-lg border border-neutral-200 bg-white px-2 py-2"
        >
          {Object.entries(QUESTION_TYPES).map(([type, { label }]) => (
            <option key={type} value={type}>
              {label}
            </option>
          ))}
        </select>

        <label className={`cursor-pointer items-center justify-between ${question.type === "statement" ? "hidden" : "flex"}`}>
          Required
          <input
            type="checkbox"
            role="switch"
            checked={question.required}
            onChange={(e) => onChange({ ...question, required: e.target.checked })}
            className="relative h-5 w-9 cursor-pointer appearance-none rounded-full bg-neutral-300 transition after:absolute after:left-0.5 after:top-0.5 after:h-4 after:w-4 after:rounded-full after:bg-white after:transition-transform checked:bg-[#3c323e] checked:after:translate-x-4"
          />
        </label>

        {(question.type === "rating" || question.type === "opinion_scale") && (
          <label className="flex items-center justify-between">
            Scale
            <select
              value={Number(question.settings.max ?? 5)}
              onChange={(e) => onChange({ ...question, settings: { ...question.settings, max: Number(e.target.value) } })}
              className="rounded-lg border border-neutral-200 bg-white px-2 py-1"
            >
              {[3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
        )}
        {addRow("Image or video")}
      </div>

      <div className={box}>{addRow("Logic")}</div>
      <div className={box}>{addRow("Comments")}</div>
    </div>
  );
}

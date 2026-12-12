"use client";

// The one-question-at-a-time experience.
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ApiError } from "@/lib/api";
import type { FormDetail } from "@/lib/types";
import { checkAnswer } from "@/lib/validation";
import { AnswerInput } from "./AnswerInput";

interface FormPlayerProps {
  form: FormDetail;
  onSubmit: (answers: Record<string, string>) => Promise<unknown>;
}

// The new question slides in from below when going forward, from above when going back.
const slide = {
  enter: (direction: number) => ({ y: direction * 80, opacity: 0 }),
  center: { y: 0, opacity: 1 },
  exit: (direction: number) => ({ y: direction * -80, opacity: 0 }),
};

export function FormPlayer({ form, onSubmit }: FormPlayerProps) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const autoAdvance = useRef<number | undefined>(undefined);
  const movedAt = useRef(0);

  const { questions } = form;
  const question = questions[index];
  const value = answers[question?.id] ?? "";
  const isLast = index === questions.length - 1;
  const answered = questions.filter((q) => answers[q.id]).length;

  useEffect(() => () => window.clearTimeout(autoAdvance.current), []);

  function goTo(next: number) {
    window.clearTimeout(autoAdvance.current);
    movedAt.current = Date.now();
    setDirection(next > index ? 1 : -1);
    setError("");
    setIndex(next);
  }

  async function advance(all = answers) {
    // Ignore key repeats while the slide animation is still running.
    if (sending || Date.now() - movedAt.current < 400) return;
    const problem = checkAnswer(question, all[question.id] ?? "");
    if (problem) return setError(problem);
    if (!isLast) return goTo(index + 1);

    setSending(true);
    try {
      await onSubmit(all);
      setDone(true);
    } catch (e) {
      // If the server rejected an answer, jump back to that question.
      const errors = e instanceof ApiError ? e.errors : {};
      const bad = questions.findIndex((q) => errors[q.id]);
      if (bad >= 0) goTo(bad);
      setError(bad >= 0 ? errors[questions[bad].id] : (e as Error).message);
    } finally {
      setSending(false);
    }
  }

  function setAnswer(next: string) {
    window.clearTimeout(autoAdvance.current);
    setAnswers({ ...answers, [question.id]: next });
    setError("");
  }

  /** For choices: show the selection briefly, then move on. */
  function pick(next: string) {
    setAnswer(next);
    const all = { ...answers, [question.id]: next };
    autoAdvance.current = window.setTimeout(() => advance(all), 500);
  }

  function handleKey(e: KeyboardEvent) {
    if (done || !question || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
    const target = e.target as HTMLElement;
    const typing = target.tagName === "INPUT" || target.tagName === "TEXTAREA";

    if (e.key === "Enter") {
      // A focused button handles Enter itself. Shift+Enter is a new line.
      if (target.tagName === "BUTTON" || e.shiftKey) return;
      e.preventDefault();
      advance();
    } else if ((e.key === "ArrowUp" || e.key === "ArrowDown") && target.tagName !== "TEXTAREA" && !target.closest("[data-dropdown]")) {
      e.preventDefault();
      if (e.key === "ArrowDown") advance();
      else if (index > 0) goTo(index - 1);
    } else if (!typing && e.key.length === 1) {
      // Letter and number shortcuts for choices.
      const key = e.key.toLowerCase();
      if (question.type === "multiple_choice") {
        const option = question.options[key.charCodeAt(0) - 97];
        if (option) pick(option.label);
      } else if (question.type === "yes_no" && (key === "y" || key === "n")) {
        pick(key === "y" ? "Yes" : "No");
      } else if (question.type === "rating") {
        const n = Number(key);
        if (n >= 1 && n <= Number(question.settings.max ?? 5)) pick(key);
      }
    }
  }

  // Re-attached after every render so it always sees the latest answers.
  useEffect(() => {
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  });

  if (done || !question) {
    return (
      <div className="flex h-dvh flex-col items-center justify-center p-8 text-center">
        <h1 className="text-3xl">{done ? form.thankyou_title : "This form has no questions yet."}</h1>
        {done && <p className="mt-3 whitespace-pre-wrap text-lg text-neutral-500">{form.thankyou_message}</p>}
      </div>
    );
  }

  const arrow = "bg-blue-700 p-2 text-white disabled:opacity-40";

  return (
    <div className="relative h-dvh overflow-hidden">
      <div
        role="progressbar"
        aria-label="Progress"
        aria-valuenow={answered}
        aria-valuemin={0}
        aria-valuemax={questions.length}
        className="absolute inset-x-0 top-0 z-10 h-1 bg-blue-100"
      >
        <div className="h-full bg-blue-700 transition-all duration-500" style={{ width: `${(answered / questions.length) * 100}%` }} />
      </div>

      <AnimatePresence mode="wait" custom={direction}>
        <motion.section
          key={question.id}
          custom={direction}
          variants={slide}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.3, ease: "easeInOut" }}
          className="flex h-full overflow-y-auto px-6 py-16"
        >
          <div className="m-auto flex w-full max-w-2xl gap-3">
            <span className="pt-1 text-blue-700">{index + 1}&rarr;</span>
            <div className="min-w-0 flex-1">
              <h1 className="text-2xl">
                {question.title || "..."}
                {question.required && <span className="text-red-500"> *</span>}
              </h1>
              {question.description && <p className="mt-2 text-lg text-neutral-500">{question.description}</p>}
              <div className="mt-8">
                <AnswerInput question={question} value={value} onType={setAnswer} onPick={pick} />
              </div>
              {error && (
                <p role="alert" className="mt-4 w-fit rounded bg-red-100 px-3 py-1 text-sm text-red-700">
                  {error}
                </p>
              )}
              <div className="mt-6 flex items-center gap-3">
                <button
                  onClick={() => advance()}
                  disabled={sending}
                  className="flex items-center gap-1 rounded bg-blue-700 px-4 py-2 text-lg font-medium text-white hover:bg-blue-800 disabled:opacity-50"
                >
                  {sending ? "Sending..." : isLast ? "Submit" : "OK"} <Check size={18} />
                </button>
                <span className="hidden text-xs sm:inline">
                  press <b>Enter &crarr;</b>
                </span>
              </div>
            </div>
          </div>
        </motion.section>
      </AnimatePresence>

      <div className="absolute bottom-4 right-4 flex gap-px overflow-hidden rounded-md">
        <button aria-label="Previous question" onClick={() => goTo(index - 1)} disabled={index === 0} className={arrow}>
          <ChevronUp size={18} />
        </button>
        <button aria-label="Next question" onClick={() => advance()} disabled={isLast} className={arrow}>
          <ChevronDown size={18} />
        </button>
      </div>
    </div>
  );
}

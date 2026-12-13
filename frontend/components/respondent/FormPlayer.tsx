"use client";

// The one-question-at-a-time experience.
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toggleLine } from "@/lib/answers";
import { ApiError } from "@/lib/api";
import { scaleOf } from "@/lib/questionTypes";
import { themeStyle } from "@/lib/themes";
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
  const [started, setStarted] = useState(form.theme.welcome_title === undefined);
  const autoAdvance = useRef<number | undefined>(undefined);
  const movedAt = useRef(0);

  const { questions } = form;
  const question = questions[index];
  const value = answers[question?.id] ?? "";
  const isLast = index === questions.length - 1;
  // Statements have nothing to answer, so they do not count towards progress.
  const answerable = questions.filter((q) => q.type !== "statement");
  const answered = answerable.filter((q) => answers[q.id]).length;
  const style = themeStyle(form.theme);

  useEffect(() => () => window.clearTimeout(autoAdvance.current), []);

  function start() {
    movedAt.current = Date.now();
    setStarted(true);
  }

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
    // These controls need the arrow keys for themselves.
    const usesArrows = target.matches("textarea, input[type=date], input[type=radio]") || Boolean(target.closest("[data-dropdown]"));

    if (!started) {
      if (e.key === "Enter" && target.tagName !== "BUTTON") {
        e.preventDefault();
        start();
      }
      return;
    }

    if (e.key === "Enter") {
      // A focused button handles Enter itself (except multi-select choices). Shift+Enter is a new line.
      if ((target.tagName === "BUTTON" && !target.dataset.multi) || e.shiftKey) return;
      e.preventDefault();
      advance();
    } else if ((e.key === "ArrowUp" || e.key === "ArrowDown") && !usesArrows) {
      e.preventDefault();
      if (e.key === "ArrowDown") advance();
      else if (index > 0) goTo(index - 1);
    } else if (!typing && e.key.length === 1) {
      // Letter and number shortcuts for choices.
      const key = e.key.toLowerCase();
      const option = question.options.filter((o) => o.label)[key.charCodeAt(0) - 97];
      const { type } = question;
      if ((type === "multiple_choice" || type === "picture_choice") && option) {
        pick(option.label);
      } else if ((type === "checkbox" || type === "ranking") && option) {
        setAnswer(toggleLine(value, option.label));
      } else if ((type === "yes_no" || type === "legal") && (key === "y" || key === "n")) {
        const [yes, no] = type === "yes_no" ? ["Yes", "No"] : ["I accept", "I don't accept"];
        pick(key === "y" ? yes : no);
      } else if (type === "rating" || type === "opinion_scale" || type === "nps") {
        if (scaleOf(question).map(String).includes(key)) pick(key);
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
      <div style={style} className="flex h-dvh flex-col items-center justify-center bg-(--bg) p-8 text-center text-(--fg)">
        <h1 className="text-3xl">{done ? form.thankyou_title : "This form has no questions yet."}</h1>
        {done && <p className="mt-3 whitespace-pre-wrap text-lg opacity-70">{form.thankyou_message}</p>}
      </div>
    );
  }

  if (!started) {
    return (
      <div style={style} className="flex h-dvh flex-col items-center justify-center bg-(--bg) p-8 text-center text-(--fg)">
        <h1 className="text-3xl">{form.theme.welcome_title}</h1>
        <p className="mt-3 whitespace-pre-wrap text-lg opacity-70">{form.theme.welcome_message}</p>
        <button onClick={start} className="mt-8 rounded bg-(--accent) px-6 py-2 text-xl font-medium text-(--on-accent)">
          {form.theme.welcome_button || "Start"}
        </button>
        <p className="mt-2 text-xs">
          press <b>Enter &crarr;</b>
        </p>
      </div>
    );
  }

  const arrow = "bg-(--accent) p-2 text-(--on-accent) disabled:opacity-40";

  return (
    <div style={style} className="relative h-dvh overflow-hidden bg-(--bg) text-(--fg)">
      <div
        role="progressbar"
        aria-label="Progress"
        aria-valuenow={answered}
        aria-valuemin={0}
        aria-valuemax={answerable.length}
        className="absolute inset-x-0 top-0 z-10 h-1 bg-(--accent)/20"
      >
        <div
          className="h-full bg-(--accent) transition-all duration-500"
          style={{ width: `${(answered / Math.max(answerable.length, 1)) * 100}%` }}
        />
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
            <span className="pt-1 text-(--accent)">{index + 1}&rarr;</span>
            <div className="min-w-0 flex-1">
              <h1 className="text-2xl">
                {question.title || "..."}
                {question.required && <span className="text-red-500"> *</span>}
              </h1>
              {question.description && <p className="mt-2 text-lg opacity-70">{question.description}</p>}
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
                  className="flex items-center gap-1 rounded bg-(--accent) px-4 py-2 text-lg font-medium text-(--on-accent) hover:opacity-90 disabled:opacity-50"
                >
                  {sending ? "Sending..." : isLast ? "Submit" : question.type === "statement" ? "Continue" : "OK"} <Check size={18} />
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

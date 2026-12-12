// The same rules as backend/app/services/validation.py, for instant feedback.
import type { Question } from "./types";

export function checkAnswer(question: Question, value: string): string {
  const answer = value.trim();
  if (!answer) return question.required ? "Please fill this in" : "";
  if (question.type === "email" && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(answer)) {
    return "That email doesn't look right";
  }
  if (question.type === "number" && !Number.isFinite(Number(answer))) {
    return "Numbers only please";
  }
  return "";
}

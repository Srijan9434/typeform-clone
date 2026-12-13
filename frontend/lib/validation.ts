// The same rules as backend/app/services/validation.py, for instant feedback.
import { getPair, lines } from "./answers";
import { FIELDS } from "./questionTypes";
import type { Question } from "./types";

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const PHONE = /^\+?[0-9 ()-]{7,20}$/;
const WEBSITE = /^(https?:\/\/)?[^\s/.]+(\.[^\s/.]+)+(\/\S*)?$/;

export function checkAnswer(question: Question, value: string): string {
  const answer = value.trim();
  const { type, required } = question;
  if (type === "statement") return "";
  if (!answer) return required ? "Please fill this in" : "";

  if (type === "email" && !EMAIL.test(answer)) return "That email doesn't look right";
  if (type === "phone" && !PHONE.test(answer)) return "That phone number doesn't look right";
  if (type === "website" && !WEBSITE.test(answer)) return "That web address doesn't look right";
  if (type === "number" && !Number.isFinite(Number(answer))) return "Numbers only please";

  const rows = new Set(question.options.map((o) => o.label).filter(Boolean));
  if (type === "ranking" && lines(answer).length < rows.size) return "Rank every choice";
  if (type === "matrix" && required && lines(answer).length < rows.size) return "Answer every row";

  const fields = FIELDS[type];
  if (fields) {
    if (required && fields.some(([name, needed]) => needed && !getPair(answer, name).trim())) {
      return "Please fill in the required fields";
    }
    const email = getPair(answer, "Email").trim();
    if (email && !EMAIL.test(email)) return "That email doesn't look right";
    const phone = getPair(answer, "Phone number").trim();
    if (phone && !PHONE.test(phone)) return "That phone number doesn't look right";
  }
  return "";
}

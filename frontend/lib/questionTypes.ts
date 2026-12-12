// Label, icon and colour for each question type, used across the app.
import {
  AlignLeft,
  ChevronDown,
  CircleCheck,
  Hash,
  ListChecks,
  type LucideIcon,
  Mail,
  Minus,
  Star,
} from "lucide-react";
import type { Question, QuestionType } from "./types";

export const QUESTION_TYPES: Record<QuestionType, { label: string; icon: LucideIcon; color: string }> = {
  short_text: { label: "Short Text", icon: Minus, color: "bg-sky-200" },
  long_text: { label: "Long Text", icon: AlignLeft, color: "bg-sky-200" },
  multiple_choice: { label: "Multiple Choice", icon: ListChecks, color: "bg-violet-200" },
  dropdown: { label: "Dropdown", icon: ChevronDown, color: "bg-violet-200" },
  yes_no: { label: "Yes/No", icon: CircleCheck, color: "bg-violet-200" },
  email: { label: "Email", icon: Mail, color: "bg-pink-200" },
  number: { label: "Number", icon: Hash, color: "bg-amber-200" },
  rating: { label: "Rating", icon: Star, color: "bg-emerald-200" },
};

export const newId = () => crypto.randomUUID().replaceAll("-", "");

export const hasOptions = (type: QuestionType) => type === "multiple_choice" || type === "dropdown";

export function newQuestion(type: QuestionType): Question {
  return {
    id: newId(),
    type,
    title: "",
    description: "",
    required: false,
    settings: type === "rating" ? { max: 5 } : {},
    options: hasOptions(type) ? [{ id: newId(), label: "" }] : [],
  };
}

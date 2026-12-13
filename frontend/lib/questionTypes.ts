// Label, icon and colour for each question type, used across the app.
import {
  AlignLeft, Calendar, ChartNoAxesColumn, ChevronDown, CircleCheck, Gauge, Hash, Image as ImageIcon,
  Link2, ListChecks, ListOrdered, type LucideIcon, Mail, MapPin, Minus, Phone, Quote, Scale,
  Signature, SquareCheck, Star, Table, UserRound,
} from "lucide-react";
import type { Question, QuestionType } from "./types";

export const QUESTION_TYPES: Record<QuestionType, { label: string; icon: LucideIcon; color: string }> = {
  short_text: { label: "Short Text", icon: Minus, color: "bg-sky-200" },
  long_text: { label: "Long Text", icon: AlignLeft, color: "bg-sky-200" },
  statement: { label: "Statement", icon: Quote, color: "bg-neutral-200" },
  multiple_choice: { label: "Multiple Choice", icon: ListChecks, color: "bg-violet-200" },
  dropdown: { label: "Dropdown", icon: ChevronDown, color: "bg-violet-200" },
  picture_choice: { label: "Picture Choice", icon: ImageIcon, color: "bg-violet-200" },
  yes_no: { label: "Yes/No", icon: CircleCheck, color: "bg-violet-200" },
  legal: { label: "Legal", icon: Scale, color: "bg-violet-200" },
  checkbox: { label: "Checkbox", icon: SquareCheck, color: "bg-violet-200" },
  contact_info: { label: "Contact Info", icon: UserRound, color: "bg-pink-200" },
  email: { label: "Email", icon: Mail, color: "bg-pink-200" },
  phone: { label: "Phone Number", icon: Phone, color: "bg-pink-200" },
  address: { label: "Address", icon: MapPin, color: "bg-pink-200" },
  website: { label: "Website", icon: Link2, color: "bg-pink-200" },
  nps: { label: "Net Promoter Score", icon: Gauge, color: "bg-emerald-200" },
  opinion_scale: { label: "Opinion Scale", icon: ChartNoAxesColumn, color: "bg-emerald-200" },
  rating: { label: "Rating", icon: Star, color: "bg-emerald-200" },
  ranking: { label: "Ranking", icon: ListOrdered, color: "bg-emerald-200" },
  matrix: { label: "Matrix", icon: Table, color: "bg-emerald-200" },
  number: { label: "Number", icon: Hash, color: "bg-amber-200" },
  date: { label: "Date", icon: Calendar, color: "bg-amber-200" },
  signature: { label: "Signature", icon: Signature, color: "bg-amber-200" },
};

// Questions made of several boxes: [name, must be filled when required].
// Keep in step with FIELDS in backend/app/services/validation.py.
export const FIELDS: Partial<Record<QuestionType, [string, boolean][]>> = {
  contact_info: [["First name", true], ["Last name", false], ["Email", true], ["Phone number", false], ["Company", false]],
  address: [["Address", true], ["Address line 2", false], ["City", true], ["State", false], ["ZIP code", false], ["Country", true]],
};

export const newId = () => crypto.randomUUID().replaceAll("-", "");

export const hasOptions = (type: QuestionType) =>
  ["multiple_choice", "dropdown", "picture_choice", "checkbox", "ranking", "matrix"].includes(type);

export function defaultSettings(type: QuestionType): Record<string, unknown> {
  if (type === "rating") return { max: 5 };
  if (type === "opinion_scale") return { max: 10 };
  if (type === "matrix") return { columns: ["Poor", "Okay", "Good"] };
  return {};
}

/** The numbers shown for a rating or scale question. */
export function scaleOf(question: Question): number[] {
  if (question.type === "nps") return Array.from({ length: 11 }, (_, i) => i);
  return Array.from({ length: Number(question.settings.max ?? 5) }, (_, i) => i + 1);
}

export function newQuestion(type: QuestionType): Question {
  return {
    id: newId(),
    type,
    title: "",
    description: "",
    required: false,
    settings: defaultSettings(type),
    options: hasOptions(type) ? [{ id: newId(), label: "" }] : [],
  };
}

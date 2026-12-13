// These match the response shapes in backend/app/schemas.py

export type QuestionType =
  | "short_text"
  | "long_text"
  | "multiple_choice"
  | "dropdown"
  | "email"
  | "number"
  | "yes_no"
  | "rating"
  | "contact_info"
  | "phone"
  | "address"
  | "website"
  | "picture_choice"
  | "legal"
  | "checkbox"
  | "nps"
  | "opinion_scale"
  | "ranking"
  | "matrix"
  | "date"
  | "signature"
  | "statement";

export interface Option {
  id: string;
  label: string;
}

export interface Question {
  id: string;
  type: QuestionType;
  title: string;
  description: string;
  required: boolean;
  settings: Record<string, unknown>;
  options: Option[];
}

export interface FormSummary {
  id: number;
  title: string;
  slug: string;
  status: "draft" | "published";
  updated_at: string;
  response_count: number;
}

export interface FormDetail {
  id: number;
  title: string;
  slug: string;
  status: "draft" | "published";
  theme: Record<string, string>;
  thankyou_title: string;
  thankyou_message: string;
  questions: Question[];
}

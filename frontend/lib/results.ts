// Types and API calls for the results page.
import { request } from "./api";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export interface ResponseRow {
  id: string;
  submitted_at: string;
  answers: Record<string, string>;
}

export interface ResponseTable {
  title: string;
  questions: { id: string; title: string; type: string }[];
  responses: ResponseRow[];
}

export interface QuestionSummary {
  id: string;
  title: string;
  type: string;
  answered: number;
  counts: { label: string; count: number }[];
  average: number | null;
  recent: string[];
}

export interface Summary {
  total: number;
  views: number;
  completion_rate: number;
  questions: QuestionSummary[];
}

export const resultsApi = {
  table: (formId: number) => request<ResponseTable>(`/api/forms/${formId}/responses`),
  summary: (formId: number) => request<Summary>(`/api/forms/${formId}/summary`),
  csvUrl: (formId: number) => `${API_URL}/api/forms/${formId}/responses/export`,
};

// The server stores UTC time without a "Z", so we add it before converting.
export const formatDateTime = (value: string) =>
  new Date(`${value}Z`).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });

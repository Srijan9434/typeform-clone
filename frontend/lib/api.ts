// Every call to the backend goes through this file.
import type { FormDetail, FormSummary, Question } from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export class ApiError extends Error {
  // For a rejected submission: question id -> what is wrong with its answer.
  constructor(
    message: string,
    public errors: Record<string, string> = {},
  ) {
    super(message);
  }
}

export async function request<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => null);
    const message =
      typeof error?.detail === "string" ? error.detail : "Something went wrong";
    throw new ApiError(message, error?.detail?.errors);
  }

  // 204 means "done, nothing to send back" (used by delete).
  if (response.status === 204) return undefined as T;
  return response.json();
}

export const api = {
  listForms: () => request<FormSummary[]>("/api/forms"),
  createForm: (title: string) => request<FormSummary>("/api/forms", "POST", { title }),
  getForm: (id: number) => request<FormDetail>(`/api/forms/${id}`),
  updateForm: (id: number, changes: Partial<FormDetail>) =>
    request<FormDetail>(`/api/forms/${id}`, "PATCH", changes),
  deleteForm: (id: number) => request<void>(`/api/forms/${id}`, "DELETE"),
  duplicateForm: (id: number) =>
    request<FormDetail>(`/api/forms/${id}/duplicate`, "POST"),
  publishForm: (id: number) => request<FormDetail>(`/api/forms/${id}/publish`, "POST"),
  unpublishForm: (id: number) =>
    request<FormDetail>(`/api/forms/${id}/unpublish`, "POST"),
  saveQuestions: (id: number, questions: Question[]) =>
    request<FormDetail>(`/api/forms/${id}/questions`, "PUT", questions),
  getPublicForm: (slug: string) => request<FormDetail>(`/api/public/forms/${slug}`),
  submitResponse: (slug: string, answers: Record<string, string>) =>
    request<{ id: string }>(`/api/public/forms/${slug}/responses`, "POST", { answers }),
};

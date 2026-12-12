"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { FormSummary } from "@/lib/types";

export default function Home() {
  const [forms, setForms] = useState<FormSummary[]>([]);
  const [error, setError] = useState("");

  // Runs once, when the page first appears.
  useEffect(() => {
    api
      .listForms()
      .then(setForms)
      .catch((e: Error) => setError(e.message));
  }, []);

  return (
    <main className="p-8">
      <h1 className="text-2xl font-semibold">My forms</h1>
      {error && <p className="mt-4 text-red-600">{error}</p>}
      <ul className="mt-4 space-y-2">
        {forms.map((form) => (
          <li key={form.id} className="rounded border p-3">
            {form.title} · {form.status} · {form.response_count} responses
          </li>
        ))}
      </ul>
    </main>
  );
}
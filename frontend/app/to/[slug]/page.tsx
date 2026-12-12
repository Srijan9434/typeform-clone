"use client";

// The public link: /to/<slug>
import { useParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { FormPlayer } from "@/components/respondent/FormPlayer";
import { api } from "@/lib/api";
import type { FormDetail } from "@/lib/types";

export default function PublicPage() {
  return (
    <Suspense fallback={null}>
      <PublicForm />
    </Suspense>
  );
}

function PublicForm() {
  const { slug } = useParams<{ slug: string }>();
  const [form, setForm] = useState<FormDetail | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .getPublicForm(slug)
      .then(setForm)
      .catch((e: Error) => setError(e.message));
  }, [slug]);

  if (error) return <p className="p-8 text-center text-xl">{error}</p>;
  if (!form) return <p className="p-8 text-center text-neutral-400">Loading...</p>;
  return <FormPlayer form={form} onSubmit={(answers) => api.submitResponse(slug, answers)} />;
}

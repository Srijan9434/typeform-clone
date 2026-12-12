"use client";

// Loads one form and keeps it saved while the creator edits it.
import { useCallback, useEffect, useRef, useState } from "react";
import { useToast } from "@/components/ui/Toast";
import { api } from "@/lib/api";
import type { FormDetail, Question } from "@/lib/types";

export function useFormEditor(formId: number) {
  const toast = useToast();
  const [form, setForm] = useState<FormDetail | null>(null);
  const [saveState, setSaveState] = useState<"Saved" | "Saving..." | "Not saved">("Saved");

  const latest = useRef<Question[]>([]);
  const timer = useRef<number | null>(null);
  // Saves run one after another, so an old save can never overwrite a newer one.
  const queue = useRef<Promise<boolean>>(Promise.resolve(true));

  useEffect(() => {
    api
      .getForm(formId)
      .then((data) => {
        latest.current = data.questions;
        setForm(data);
      })
      .catch((e: Error) => toast(e.message));
  }, [formId, toast]);

  const saveNow = useCallback(() => {
    if (timer.current === null) return queue.current;
    window.clearTimeout(timer.current);
    timer.current = null;
    const questions = latest.current;
    queue.current = queue.current.then(async () => {
      try {
        await api.saveQuestions(formId, questions);
        if (latest.current === questions) setSaveState("Saved");
        return true;
      } catch (e) {
        setSaveState("Not saved");
        toast((e as Error).message);
        return false;
      }
    });
    return queue.current;
  }, [formId, toast]);

  // Save anything still waiting when the creator leaves the page.
  useEffect(() => () => void saveNow(), [saveNow]);

  /** Update the screen at once, and save after a short pause in typing. */
  function setQuestions(questions: Question[]) {
    latest.current = questions;
    setForm((current) => current && { ...current, questions });
    setSaveState("Saving...");
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(saveNow, 700);
  }

  async function updateDetails(changes: Partial<FormDetail>) {
    setForm((current) => current && { ...current, ...changes });
    try {
      await api.updateForm(formId, changes);
    } catch (e) {
      toast((e as Error).message);
    }
  }

  async function setPublished(published: boolean) {
    if (!(await saveNow())) return false;
    try {
      const result = published ? await api.publishForm(formId) : await api.unpublishForm(formId);
      setForm((current) => current && { ...current, status: result.status });
      toast(published ? "Form published" : "Form unpublished");
      return true;
    } catch (e) {
      toast((e as Error).message);
      return false;
    }
  }

  return { form, saveState, setQuestions, updateDetails, setPublished };
}

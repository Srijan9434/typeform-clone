"use client";

import { Monitor, Plus, Smartphone, SquareCheck } from "lucide-react";
import { useParams } from "next/navigation";
import { Suspense, useState } from "react";
import { AddQuestionModal } from "@/components/builder/AddQuestionModal";
import { Canvas } from "@/components/builder/Canvas";
import { QuestionList } from "@/components/builder/QuestionList";
import { SettingsPanel } from "@/components/builder/SettingsPanel";
import { ShareModal } from "@/components/builder/ShareModal";
import { ThankYouEditor } from "@/components/builder/ThankYouEditor";
import { TopBar } from "@/components/builder/TopBar";
import { useFormEditor } from "@/components/builder/useFormEditor";
import { useToast } from "@/components/ui/Toast";
import { newId, newQuestion } from "@/lib/questionTypes";
import type { Question, QuestionType } from "@/lib/types";

const ENDING = "ending";

// Next.js needs a Suspense boundary around code that reads the URL.
export default function BuilderPage() {
  return (
    <Suspense fallback={<p className="p-8 text-neutral-500">Loading...</p>}>
      <Builder />
    </Suspense>
  );
}

function Builder() {
  const { id } = useParams<{ id: string }>();
  const toast = useToast();
  const { form, saveState, setQuestions, updateDetails, setPublished } = useFormEditor(Number(id));
  const [selected, setSelected] = useState("");
  const [adding, setAdding] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [mobile, setMobile] = useState(false);

  if (!form) return <p className="p-8 text-neutral-500">Loading...</p>;

  const { questions } = form;
  // Fall back to the first question if nothing is selected yet.
  const current = selected === ENDING ? undefined : (questions.find((q) => q.id === selected) ?? questions[0]);
  const change = (question: Question) => setQuestions(questions.map((q) => (q.id === question.id ? question : q)));

  function add(type: QuestionType) {
    const question = newQuestion(type);
    setQuestions([...questions, question]);
    setSelected(question.id);
    setAdding(false);
  }

  function duplicate(source: Question) {
    const copy = { ...source, id: newId(), options: source.options.map((o) => ({ ...o, id: newId() })) };
    const next = [...questions];
    next.splice(questions.indexOf(source) + 1, 0, copy);
    setQuestions(next);
    setSelected(copy.id);
  }

  async function publish() {
    if (await setPublished(true)) setSharing(true);
  }

  return (
    <div className="flex h-screen flex-col">
      <TopBar
        form={form}
        saveState={saveState}
        onRename={(title) => updateDetails({ title })}
        onShare={() => setSharing(true)}
        onPublish={publish}
        onResults={() => toast("Results page is coming next")}
      />

      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <aside className="flex max-h-56 shrink-0 flex-col border-r border-neutral-200 p-3 md:max-h-none md:w-60">
          <button
            onClick={() => setAdding(true)}
            className="mb-3 flex items-center justify-center gap-1 rounded-lg bg-neutral-900 py-2 text-sm text-white"
          >
            <Plus size={15} /> Add content
          </button>
          <div className="min-h-0 flex-1 overflow-y-auto">
            <QuestionList
              questions={questions}
              selectedId={current?.id ?? ""}
              onSelect={setSelected}
              onReorder={setQuestions}
              onDuplicate={duplicate}
              onDelete={(questionId) => setQuestions(questions.filter((q) => q.id !== questionId))}
            />
          </div>
          <p className="mt-2 border-t border-neutral-200 pt-3 text-xs font-medium text-neutral-500">Endings</p>
          <button
            onClick={() => setSelected(ENDING)}
            className={`mt-1 flex items-center gap-2 rounded-lg p-2 text-left text-xs ${
              selected === ENDING ? "bg-neutral-200/70" : "hover:bg-neutral-100"
            }`}
          >
            <SquareCheck size={16} /> Thank you screen
          </button>
        </aside>

        <main className="flex min-h-0 flex-1 flex-col bg-neutral-100 p-4">
          <div className="mb-2 flex justify-end gap-1">
            <button
              aria-label={mobile ? "Desktop view" : "Mobile view"}
              onClick={() => setMobile(!mobile)}
              className="rounded-lg bg-white p-2 shadow-sm"
            >
              {mobile ? <Monitor size={16} /> : <Smartphone size={16} />}
            </button>
          </div>
          <div
            className={`mx-auto flex min-h-0 flex-1 items-center justify-center overflow-y-auto rounded-lg bg-white shadow-sm ${
              mobile ? "w-full max-w-sm" : "w-full"
            }`}
          >
            {selected === ENDING && <ThankYouEditor form={form} onSave={updateDetails} />}
            {current && (
              <Canvas key={current.id} question={current} number={questions.indexOf(current) + 1} onChange={change} />
            )}
            {!current && selected !== ENDING && (
              <button onClick={() => setAdding(true)} className="text-neutral-500 underline">
                Add your first question
              </button>
            )}
          </div>
        </main>

        <aside className="shrink-0 overflow-y-auto border-l border-neutral-200 p-4 md:w-64">
          {current ? (
            <SettingsPanel question={current} onChange={change} />
          ) : (
            <p className="text-sm text-neutral-500">Click text on the screen to edit it.</p>
          )}
        </aside>
      </div>

      {adding && <AddQuestionModal onClose={() => setAdding(false)} onAdd={add} />}
      {sharing && (
        <ShareModal
          form={form}
          onClose={() => setSharing(false)}
          onPublish={() => setPublished(true)}
          onUnpublish={() => setPublished(false)}
        />
      )}
    </div>
  );
}

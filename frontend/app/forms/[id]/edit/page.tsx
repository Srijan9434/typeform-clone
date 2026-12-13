"use client";

import { Lightbulb, Mic, Plus, Rows3, SendHorizontal, SquareCheck } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useState } from "react";
import { AddQuestionModal } from "@/components/builder/AddQuestionModal";
import { Canvas } from "@/components/builder/Canvas";
import { ConnectView } from "@/components/builder/ConnectView";
import { DesignModal } from "@/components/builder/DesignModal";
import { PreviewModal } from "@/components/builder/PreviewModal";
import { QuestionList } from "@/components/builder/QuestionList";
import { SettingsPanel } from "@/components/builder/SettingsPanel";
import { ShareModal } from "@/components/builder/ShareModal";
import { ThankYouEditor } from "@/components/builder/ThankYouEditor";
import { Toolbar } from "@/components/builder/Toolbar";
import { TopBar, type BuilderTab } from "@/components/builder/TopBar";
import { useFormEditor } from "@/components/builder/useFormEditor";
import { WelcomeEditor } from "@/components/builder/WelcomeEditor";
import { WorkflowView } from "@/components/builder/WorkflowView";
import { useToast } from "@/components/ui/Toast";
import { newId, newQuestion } from "@/lib/questionTypes";
import { themeStyle } from "@/lib/themes";
import type { Question, QuestionType } from "@/lib/types";

const ENDING = "ending";
const WELCOME = "welcome";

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
  const router = useRouter();
  const toast = useToast();
  const { form, saveState, setQuestions, updateDetails, setPublished } = useFormEditor(Number(id));
  const [selected, setSelected] = useState("");
  const [adding, setAdding] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [previewing, setPreviewing] = useState(false);
  const [designing, setDesigning] = useState(false);
  const [tab, setTab] = useState<BuilderTab>("Content");

  if (!form) return <p className="p-8 text-neutral-500">Loading...</p>;

  const { questions } = form;
  // Fall back to the first question if nothing is selected yet.
  const hasWelcome = form.theme.welcome_title !== undefined;
  const onScreen = selected === ENDING || (selected === WELCOME && hasWelcome);
  const current = onScreen ? undefined : (questions.find((q) => q.id === selected) ?? questions[0]);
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

  function addWelcome() {
    if (!form) return;
    if (!hasWelcome) updateDetails({ theme: { ...form.theme, welcome_title: "Welcome!" } });
    setSelected(WELCOME);
    setAdding(false);
  }

  function removeWelcome() {
    if (!form) return;
    const theme = { ...form.theme };
    delete theme.welcome_title;
    delete theme.welcome_message;
    delete theme.welcome_button;
    updateDetails({ theme });
    setSelected("");
  }

  async function publish() {
    if (await setPublished(true)) setSharing(true);
  }

  const panel = "rounded-xl bg-[#f7f7f8]";
  const soon = (name: string) => () => toast(`${name} is coming soon`);

  return (
    <div className="flex h-screen flex-col bg-white text-[#3c323e]">
      <TopBar
        form={form}
        saveState={saveState}
        tab={tab}
        onTab={setTab}
        onRename={(title) => updateDetails({ title })}
        onShare={() => setSharing(true)}
        onPublish={publish}
        onResults={() => router.push(`/forms/${id}/results`)}
      />

      <div className="flex min-h-0 flex-1 flex-col gap-3 px-4 pb-4 md:flex-row">
        {tab === "Workflow" && <WorkflowView form={form} />}
        {tab === "Connect" && <ConnectView />}
        {tab === "Content" && (
          <>
            <aside className="flex max-h-60 shrink-0 flex-col gap-3 md:max-h-none md:w-64">
              <button onClick={soon("Other layouts")} className={`${panel} hidden items-center gap-3 px-6 py-4 text-sm md:flex`}>
                <Rows3 size={16} /> Universal mode
              </button>
              <div className={`${panel} flex min-h-0 flex-[3] flex-col p-3`}>
                <p className="px-2 py-2 text-sm font-medium">Pages</p>
                <div className="min-h-0 flex-1 overflow-y-auto">
                  {hasWelcome && (
                    <button
                      onClick={() => setSelected(WELCOME)}
                      className={`flex w-full items-center gap-2 rounded-lg p-2 text-left text-sm ${
                        selected === WELCOME ? "bg-neutral-200/70" : "hover:bg-neutral-100"
                      }`}
                    >
                      <SquareCheck size={16} /> Welcome screen
                    </button>
                  )}
                  <QuestionList
                    questions={questions}
                    selectedId={current?.id ?? ""}
                    onSelect={setSelected}
                    onReorder={setQuestions}
                    onDuplicate={duplicate}
                    onDelete={(questionId) => setQuestions(questions.filter((q) => q.id !== questionId))}
                  />
                </div>
                <button
                  onClick={addWelcome}
                  className="mt-2 flex items-center gap-3 rounded-xl border border-dashed border-neutral-300 px-3 py-2 text-sm font-medium"
                >
                  <Lightbulb size={15} /> <span className="flex-1 text-left">Add Welcome Screen</span> <Plus size={14} />
                </button>
              </div>
              <div className={`${panel} hidden min-h-0 flex-[2] p-3 md:block`}>
                <p className="px-2 py-2 text-sm font-medium">Endings</p>
                <button
                  onClick={() => setSelected(ENDING)}
                  className={`flex w-full items-center gap-2 rounded-lg p-2 text-left text-sm ${
                    selected === ENDING ? "bg-neutral-200/70" : "hover:bg-neutral-100"
                  }`}
                >
                  <SquareCheck size={16} /> Thank you screen
                </button>
              </div>
              <button
                onClick={soon("AI assistant")}
                className="hidden items-center gap-2 rounded-xl border border-violet-200 px-4 py-3 text-sm text-neutral-500 md:flex"
              >
                <Mic size={15} /> <span className="flex-1 text-left">Ask AI</span> <SendHorizontal size={15} />
              </button>
            </aside>

            <main className="flex min-h-0 min-w-0 flex-1 flex-col gap-3">
              <Toolbar
                mobile={mobile}
                onAdd={() => setAdding(true)}
                onDesign={() => setDesigning(true)}
                onMobile={() => setMobile(!mobile)}
                onPreview={() => setPreviewing(true)}
              />
              <div className="flex min-h-0 flex-1 px-1 py-6 md:px-4 md:py-12">
                <div
                  style={themeStyle(form.theme)}
                  className={`mx-auto flex min-h-0 flex-1 justify-center overflow-y-auto border border-neutral-200 bg-(--bg) text-(--fg) ${
                    mobile ? "w-full max-w-sm" : "w-full"
                  }`}
                >
                  {selected === ENDING && (
                    <div className="my-auto flex w-full justify-center">
                      <ThankYouEditor form={form} onSave={updateDetails} />
                    </div>
                  )}
                  {selected === WELCOME && hasWelcome && (
                    <WelcomeEditor form={form} onSave={updateDetails} onRemove={removeWelcome} />
                  )}
                  {current && (
                    <Canvas key={current.id} question={current} number={questions.indexOf(current) + 1} onChange={change} />
                  )}
                  {!current && !onScreen && (
                    <button onClick={() => setAdding(true)} className="self-center underline opacity-70">
                      Add your first question
                    </button>
                  )}
                </div>
              </div>
            </main>

            <aside className="shrink-0 overflow-y-auto md:w-72">
              {current ? (
                <SettingsPanel question={current} onChange={change} />
              ) : (
                <p className={`${panel} p-4 text-sm text-neutral-500`}>Click text on the screen to edit it.</p>
              )}
            </aside>
          </>
        )}
      </div>

      {adding && <AddQuestionModal onClose={() => setAdding(false)} onAdd={add} onWelcome={addWelcome} />}
      {designing && (
        <DesignModal
          current={form.theme.name ?? "classic"}
          onPick={(name) => updateDetails({ theme: { ...form.theme, name } })}
          onClose={() => setDesigning(false)}
        />
      )}
      {previewing && <PreviewModal form={form} onClose={() => setPreviewing(false)} />}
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

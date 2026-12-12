"use client";

// The Workflow tab: the questions drawn as a left-to-right flow.
import { ArrowRight, Blocks, GitBranch, Mail, SquareCheck, Users } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import { QUESTION_TYPES } from "@/lib/questionTypes";
import type { FormDetail } from "@/lib/types";

const ACTIONS = [
  { title: "Connect", text: "Send responses to sheets and other apps.", icon: Blocks },
  { title: "Automations", text: "Activate automations based on submissions to this form.", icon: GitBranch },
  { title: "Completion reminder", text: "Remind people to finish your form.", icon: Mail },
  { title: "Contacts", text: "Map form responses to create or update your contacts.", icon: Users },
];

export function WorkflowView({ form }: { form: FormDetail }) {
  const toast = useToast();
  const card = "flex h-28 w-44 shrink-0 flex-col gap-2 rounded-xl border border-neutral-200 bg-white p-4 text-xs";

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 md:flex-row">
      <div className="flex min-h-0 min-w-0 flex-1 flex-col rounded-xl bg-[#f7f7f8]">
        <div className="flex gap-6 border-b border-neutral-200 px-6 py-4 text-sm font-medium">
          {["Logic", "Scoring", "Tagging", "Outcome quiz"].map((name) => (
            <button key={name} onClick={() => toast(`${name} is coming soon`)}>
              {name}
            </button>
          ))}
        </div>
        <div className="flex flex-1 items-center overflow-auto p-8">
          {form.questions.map((q, i) => {
            const { icon: Icon, color } = QUESTION_TYPES[q.type];
            return (
              <div key={q.id} className="flex items-center">
                <div className={card}>
                  <span className={`flex w-fit items-center gap-2 rounded px-2 py-0.5 ${color}`}>
                    <Icon size={13} /> {i + 1}
                  </span>
                  <span className="line-clamp-3">{q.title || "..."}</span>
                </div>
                <span className="flex items-center text-neutral-400">
                  <span className="w-10 border-t border-neutral-400" />
                  <ArrowRight size={14} className="-ml-2" />
                </span>
              </div>
            );
          })}
          <div className={card}>
            <span className="w-fit rounded bg-neutral-200 px-2 py-0.5">
              <SquareCheck size={13} />
            </span>
            <span>{form.thankyou_title}</span>
          </div>
        </div>
      </div>
      <aside className="shrink-0 space-y-3 overflow-y-auto rounded-xl bg-[#f7f7f8] p-3 text-sm md:w-72">
        <p className="px-2 py-1 font-medium">Actions</p>
        {ACTIONS.map(({ title, text, icon: Icon }) => (
          <button
            key={title}
            onClick={() => toast(`${title} is coming soon`)}
            className="block w-full rounded-xl border border-dashed border-neutral-300 p-4 text-left"
          >
            <Icon size={18} />
            <p className="mt-3 font-medium">{title}</p>
            <p className="mt-1 text-neutral-500">{text}</p>
          </button>
        ))}
      </aside>
    </div>
  );
}

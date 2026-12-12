"use client";

import { LayoutGrid, List, PanelsTopLeft, Plus, Sparkles, UserPlus, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { FormRow, GRID } from "@/components/dashboard/FormRow";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { AccountBar, SectionTabs } from "@/components/dashboard/TopNav";
import { Modal, NameModal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { api } from "@/lib/api";
import type { FormSummary } from "@/lib/types";

// Which pop-up is open, and for which form.
type Dialog =
  | { kind: "create" }
  | { kind: "rename"; form: FormSummary }
  | { kind: "delete"; form: FormSummary }
  | null;

type Sort = "created" | "updated" | "name";

const SORTERS: Record<Sort, (a: FormSummary, b: FormSummary) => number> = {
  created: (a, b) => b.id - a.id,
  updated: (a, b) => b.updated_at.localeCompare(a.updated_at),
  name: (a, b) => a.title.localeCompare(b.title),
};

const SUGGESTIONS = [
  { title: "Work requests", text: "Capture incoming requests, urgency, ownership, and required details to prioritize work and track follow-up." },
  { title: "Project kickoff", text: "Gather goals, stakeholders, timelines, resources, and success measures to launch projects with clarity." },
];

export default function Dashboard() {
  const router = useRouter();
  const toast = useToast();
  const [forms, setForms] = useState<FormSummary[] | null>(null);
  const [search, setSearch] = useState("");
  const [dialog, setDialog] = useState<Dialog>(null);
  const [menuFor, setMenuFor] = useState<number | null>(null);
  const [sort, setSort] = useState<Sort>("created");
  const [view, setView] = useState<"list" | "grid">("list");
  const [hidden, setHidden] = useState<string[]>([]);

  const load = useCallback(
    () =>
      api
        .listForms()
        .then(setForms)
        .catch(() => toast("Could not reach the server")),
    [toast],
  );

  useEffect(() => {
    load();
  }, [load]);

  // Clicking anywhere else closes the row menu.
  useEffect(() => {
    const close = () => setMenuFor(null);
    window.addEventListener("click", close);
    return () => window.removeEventListener("click", close);
  }, []);

  /** Run a change, close the pop-up, refresh the list, show a message. */
  async function run(action: () => Promise<unknown>, message: string) {
    try {
      await action();
      setDialog(null);
      await load();
      toast(message);
    } catch (e) {
      toast((e as Error).message);
    }
  }

  async function create(title: string) {
    try {
      const form = await api.createForm(title);
      router.push(`/forms/${form.id}/edit`);
    } catch (e) {
      toast((e as Error).message);
    }
  }

  async function copyLink(form: FormSummary) {
    await navigator.clipboard.writeText(`${window.location.origin}/to/${form.slug}`);
    toast("Link copied");
  }

  const visible = forms
    ?.filter((f) => f.title.toLowerCase().includes(search.toLowerCase()))
    .sort(SORTERS[sort]);
  const openCreate = () => setDialog({ kind: "create" });
  const createButton = "flex items-center gap-2 rounded-lg bg-[#3c323e] px-4 py-2 text-sm font-medium text-white";

  return (
    <div className="flex h-screen flex-col bg-white text-[#3c323e]">
      <AccountBar />

      <div className="mx-2 mb-2 flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl bg-[#f7f7f8] md:mx-4 md:mb-4">
        <SectionTabs />
        <div className="flex min-h-0 flex-1">
          <Sidebar
            search={search}
            onSearch={setSearch}
            formCount={forms?.length ?? 0}
            responseCount={forms?.reduce((sum, f) => sum + f.response_count, 0) ?? 0}
            onCreate={openCreate}
          />

          <main className="flex-1 overflow-auto p-4 md:px-8 md:py-7">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 pb-6">
              <div className="flex items-center gap-5">
                <h1 className="text-2xl">My workspace</h1>
                <button onClick={() => toast("Team collaboration is coming soon")} className="flex items-center gap-2 text-sm font-medium">
                  <UserPlus size={16} /> Invite
                </button>
              </div>
              <div className="flex gap-3 text-sm font-medium">
                <button onClick={openCreate} className={`${createButton} md:hidden`}>
                  <Plus size={15} /> Create form
                </button>
                <select
                  aria-label="Sort forms"
                  value={sort}
                  onChange={(e) => setSort(e.target.value as Sort)}
                  className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5"
                >
                  <option value="created">Date created</option>
                  <option value="updated">Last updated</option>
                  <option value="name">Alphabetical</option>
                </select>
                <div className="flex rounded-lg bg-neutral-200/60 p-0.5">
                  {(["list", "grid"] as const).map((mode) => (
                    <button
                      key={mode}
                      onClick={() => setView(mode)}
                      className={`flex items-center gap-2 rounded-md px-3 py-1 capitalize ${view === mode ? "bg-white shadow-sm" : ""}`}
                    >
                      {mode === "list" ? <List size={15} /> : <LayoutGrid size={15} />} {mode}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-7 grid gap-4 lg:grid-cols-2">
              {SUGGESTIONS.filter((s) => !hidden.includes(s.title)).map((s) => (
                <div key={s.title} className="flex gap-3 rounded-lg bg-[#fcfafd] p-4 ring-1 ring-neutral-100">
                  <span className="h-fit rounded-lg bg-purple-100 p-2 text-purple-700">
                    <Sparkles size={16} />
                  </span>
                  <div className="flex-1">
                    <p className="text-sm">{s.text}</p>
                    <button onClick={() => create(s.title)} className="mt-3 rounded-lg border border-neutral-200 bg-white px-2 py-1 text-xs font-medium">
                      Create form
                    </button>
                  </div>
                  <button aria-label="Dismiss" onClick={() => setHidden([...hidden, s.title])} className="h-fit">
                    <X size={18} />
                  </button>
                </div>
              ))}
            </div>

            <div className={`mt-6 ${view === "list" ? "min-w-[36rem]" : ""}`}>
              {view === "list" && Boolean(visible?.length) && (
                <div className={`${GRID} px-4 pb-2 text-xs text-neutral-500`}>
                  <span />
                  <span>Responses</span>
                  <span>Status</span>
                  <span>Updated</span>
                  <span />
                </div>
              )}
              <ul className={view === "list" ? "space-y-2" : "grid grid-cols-[repeat(auto-fill,minmax(13rem,1fr))] gap-4"}>
                {visible?.map((form) => (
                  <FormRow
                    key={form.id}
                    form={form}
                    view={view}
                    menuOpen={menuFor === form.id}
                    onToggleMenu={() => setMenuFor(menuFor === form.id ? null : form.id)}
                    onRename={() => setDialog({ kind: "rename", form })}
                    onDuplicate={() => run(() => api.duplicateForm(form.id), "Form duplicated")}
                    onCopyLink={() => copyLink(form)}
                    onDelete={() => setDialog({ kind: "delete", form })}
                  />
                ))}
              </ul>
              {forms === null && <p className="p-8 text-center text-neutral-500">Loading...</p>}
              {visible?.length === 0 && (
                <div className="flex flex-col items-center gap-6 py-20">
                  <span className="rounded-lg bg-sky-100 p-4 text-sky-800">
                    <PanelsTopLeft size={24} />
                  </span>
                  <p className="text-xl">{search ? "No forms match your search." : "Create a new form to get started"}</p>
                  {!search && (
                    <button onClick={openCreate} className={createButton}>
                      <Plus size={15} /> Create form
                    </button>
                  )}
                </div>
              )}
            </div>
          </main>
        </div>
      </div>

      {dialog?.kind === "create" && (
        <NameModal
          title="Create a new form"
          initialValue="My new form"
          confirmLabel="Create"
          onClose={() => setDialog(null)}
          onSubmit={create}
        />
      )}
      {dialog?.kind === "rename" && (
        <NameModal
          title="Rename form"
          initialValue={dialog.form.title}
          confirmLabel="Save"
          onClose={() => setDialog(null)}
          onSubmit={(title) => run(() => api.updateForm(dialog.form.id, { title }), "Form renamed")}
        />
      )}
      {dialog?.kind === "delete" && (
        <Modal title="Delete this form?" onClose={() => setDialog(null)}>
          <p className="text-sm text-neutral-600">
            &quot;{dialog.form.title}&quot; and all its responses will be deleted. This cannot be undone.
          </p>
          <div className="mt-6 flex justify-end gap-2">
            <button onClick={() => setDialog(null)} className="rounded-lg px-4 py-2 text-sm hover:bg-neutral-100">
              Cancel
            </button>
            <button
              onClick={() => run(() => api.deleteForm(dialog.form.id), "Form deleted")}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm text-white"
            >
              Delete
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

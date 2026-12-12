"use client";

import { LayoutGrid, Plus, Search, UserPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { FormRow, GRID } from "@/components/dashboard/FormRow";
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

export default function Dashboard() {
  const router = useRouter();
  const toast = useToast();
  const [forms, setForms] = useState<FormSummary[] | null>(null);
  const [search, setSearch] = useState("");
  const [dialog, setDialog] = useState<Dialog>(null);
  const [menuFor, setMenuFor] = useState<number | null>(null);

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

  const visible = forms?.filter((f) => f.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex h-14 items-center justify-between border-b border-neutral-200 px-5">
        <span className="text-lg font-semibold tracking-tight">formly</span>
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-neutral-900 text-xs text-white">
          DC
        </span>
      </header>

      <div className="flex flex-1">
        <aside className="hidden w-64 shrink-0 border-r border-neutral-200 p-4 md:block">
          <button
            onClick={() => setDialog({ kind: "create" })}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-neutral-900 py-2.5 text-sm text-white hover:bg-neutral-700"
          >
            <Plus size={16} /> Create a new form
          </button>
          <label className="mt-4 flex items-center gap-2 rounded-lg border border-neutral-200 px-3 py-2">
            <Search size={15} className="text-neutral-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search"
              className="w-full text-sm outline-none"
            />
          </label>
          <p className="mt-6 px-1 text-xs font-medium uppercase text-neutral-500">Workspaces</p>
          <div className="mt-2 flex justify-between rounded-lg bg-neutral-100 px-3 py-2 text-sm">
            <span className="flex items-center gap-2">
              <LayoutGrid size={15} /> My workspace
            </span>
            <span className="text-neutral-500">{forms?.length ?? 0}</span>
          </div>
        </aside>

        <main className="flex-1 overflow-x-auto bg-neutral-50 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-2xl font-medium">My workspace</h1>
            <div className="flex gap-2">
              <button
                onClick={() => toast("Team collaboration is coming soon")}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-neutral-200"
              >
                <UserPlus size={16} /> Invite
              </button>
              <button
                onClick={() => setDialog({ kind: "create" })}
                className="rounded-lg bg-neutral-900 px-3 py-2 text-sm text-white md:hidden"
              >
                New form
              </button>
            </div>
          </div>

          <div className="mt-6 min-w-[36rem]">
            <div className={`${GRID} px-4 pb-2 text-xs text-neutral-500`}>
              <span />
              <span>Responses</span>
              <span>Status</span>
              <span>Updated</span>
              <span />
            </div>
            <ul className="space-y-2">
              {visible?.map((form) => (
                <FormRow
                  key={form.id}
                  form={form}
                  menuOpen={menuFor === form.id}
                  onToggleMenu={() => setMenuFor(menuFor === form.id ? null : form.id)}
                  onRename={() => setDialog({ kind: "rename", form })}
                  onDuplicate={() => run(() => api.duplicateForm(form.id), "Form duplicated")}
                  onCopyLink={() => copyLink(form)}
                  onDelete={() => setDialog({ kind: "delete", form })}
                />
              ))}
            </ul>
            {forms === null && <p className="p-8 text-center text-neutral-500">Loading…</p>}
            {visible?.length === 0 && (
              <p className="p-8 text-center text-neutral-500">
                {search ? "No forms match your search." : "No forms yet. Create your first one."}
              </p>
            )}
          </div>
        </main>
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
            “{dialog.form.title}” and all its responses will be deleted. This cannot be undone.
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
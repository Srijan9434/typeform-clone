"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { formatDateTime, type ResponseRow, type ResponseTable } from "@/lib/results";

export function ResponsesTable({ table }: { table: ResponseTable }) {
  const [open, setOpen] = useState<ResponseRow | null>(null);
  const cell = "max-w-56 truncate border-b border-neutral-100 px-4 py-3 text-left";

  if (table.responses.length === 0) {
    return <p className="p-8 text-center text-neutral-500">No responses yet. Share your form to collect some.</p>;
  }

  return (
    <>
      <div className="overflow-x-auto rounded-xl bg-white ring-1 ring-neutral-200">
        <table className="w-full text-sm">
          <thead className="text-neutral-500">
            <tr>
              <th className={cell}>Submitted</th>
              {table.questions.map((q) => (
                <th key={q.id} className={`${cell} font-medium`}>
                  {q.title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.responses.map((r) => (
              <tr key={r.id} onClick={() => setOpen(r)} className="cursor-pointer hover:bg-neutral-50">
                <td className={`${cell} whitespace-nowrap`}>
                  <button className="underline">{formatDateTime(r.submitted_at)}</button>
                </td>
                {table.questions.map((q) => (
                  <td key={q.id} className={cell}>
                    {r.answers[q.id] ?? "-"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {open && (
        <Modal title={formatDateTime(open.submitted_at)} onClose={() => setOpen(null)}>
          <dl className="max-h-[60vh] space-y-4 overflow-y-auto">
            {table.questions.map((q) => (
              <div key={q.id}>
                <dt className="text-sm text-neutral-500">{q.title}</dt>
                <dd className="whitespace-pre-wrap break-words">{open.answers[q.id] ?? "No answer"}</dd>
              </div>
            ))}
          </dl>
        </Modal>
      )}
    </>
  );
}

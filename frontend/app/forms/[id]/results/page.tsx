"use client";

import { Download } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { ResponsesTable } from "@/components/results/ResponsesTable";
import { SummaryView } from "@/components/results/SummaryView";
import { useToast } from "@/components/ui/Toast";
import { resultsApi, type ResponseTable, type Summary } from "@/lib/results";

export default function ResultsPage() {
  return (
    <Suspense fallback={<p className="p-8 text-neutral-500">Loading...</p>}>
      <Results />
    </Suspense>
  );
}

function Results() {
  const formId = Number(useParams<{ id: string }>().id);
  const toast = useToast();
  const [tab, setTab] = useState<"Summary" | "Responses">("Summary");
  const [data, setData] = useState<{ summary: Summary; table: ResponseTable } | null>(null);

  useEffect(() => {
    Promise.all([resultsApi.summary(formId), resultsApi.table(formId)])
      .then(([summary, table]) => setData({ summary, table }))
      .catch((e: Error) => toast(e.message));
  }, [formId, toast]);

  if (!data) return <p className="p-8 text-neutral-500">Loading...</p>;

  return (
    <div className="min-h-screen bg-neutral-50">
      <header className="flex h-14 items-center justify-between gap-3 border-b border-neutral-200 bg-white px-4 text-sm">
        <div className="flex min-w-0 items-center gap-2">
          <Link href="/" className="whitespace-nowrap text-neutral-500">
            My workspace
          </Link>
          <span className="text-neutral-300">/</span>
          <span className="truncate font-medium">{data.table.title}</span>
        </div>
        <Link href={`/forms/${formId}/edit`} className="whitespace-nowrap rounded-lg px-3 py-2 hover:bg-neutral-100">
          Back to editor
        </Link>
      </header>

      <main className="mx-auto max-w-5xl p-6">
        <div className="mb-5 flex items-center justify-between">
          <div className="flex gap-1">
            {(["Summary", "Responses"] as const).map((name) => (
              <button
                key={name}
                onClick={() => setTab(name)}
                className={`rounded-lg px-3 py-2 text-sm ${tab === name ? "bg-neutral-900 text-white" : "hover:bg-neutral-200"}`}
              >
                {name}
              </button>
            ))}
          </div>
          <a
            href={resultsApi.csvUrl(formId)}
            className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm ring-1 ring-neutral-200"
          >
            <Download size={15} /> Export CSV
          </a>
        </div>
        {tab === "Summary" ? <SummaryView summary={data.summary} /> : <ResponsesTable table={data.table} />}
      </main>
    </div>
  );
}

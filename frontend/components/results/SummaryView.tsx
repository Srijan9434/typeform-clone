import type { Summary } from "@/lib/results";

export function SummaryView({ summary }: { summary: Summary }) {
  const stats = [
    { label: "Views", value: summary.views },
    { label: "Responses", value: summary.total },
    { label: "Completion rate", value: `${summary.completion_rate}%` },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl bg-white p-4 ring-1 ring-neutral-200">
            <p className="text-xs text-neutral-500">{s.label}</p>
            <p className="mt-1 text-2xl font-medium">{s.value}</p>
          </div>
        ))}
      </div>

      {summary.questions.map((q) => (
        <section key={q.id} className="rounded-xl bg-white p-5 ring-1 ring-neutral-200">
          <h2 className="font-medium">{q.title}</h2>
          <p className="text-xs text-neutral-500">
            {q.answered} of {summary.total} answered
            {q.average !== null && ` - Average ${q.average}`}
          </p>

          {q.counts.map((c) => {
            const percent = q.answered ? Math.round((c.count / q.answered) * 100) : 0;
            return (
              <div key={c.label} className="mt-3">
                <div className="flex justify-between gap-3 text-sm">
                  <span className="min-w-0 truncate">{c.label}</span>
                  <span className="shrink-0 text-neutral-500">
                    {c.count} ({percent}%)
                  </span>
                </div>
                <div className="mt-1 h-2 rounded-full bg-neutral-100">
                  <div className="h-2 rounded-full bg-violet-500" style={{ width: `${percent}%` }} />
                </div>
              </div>
            );
          })}

          {q.recent.length > 0 && (
            <ul className="mt-3 space-y-1">
              {q.recent.map((text, i) => (
                <li key={i} className="whitespace-pre-wrap break-words rounded bg-neutral-50 px-3 py-2 text-sm">
                  {text}
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </div>
  );
}

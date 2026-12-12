import { Copy, Link2, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import type { FormSummary } from "@/lib/types";

// The server stores UTC time without a "Z", so we add it before converting.
const formatDate = (value: string) =>
  new Date(`${value}Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export const GRID = "grid grid-cols-[1fr_6rem_7rem_8rem_3rem] items-center gap-4";

interface FormRowProps {
  form: FormSummary;
  menuOpen: boolean;
  onToggleMenu: () => void;
  onRename: () => void;
  onDuplicate: () => void;
  onCopyLink: () => void;
  onDelete: () => void;
}

export function FormRow({ form, menuOpen, onToggleMenu, ...actions }: FormRowProps) {
  const items = [
    { label: "Rename", icon: Pencil, run: actions.onRename },
    { label: "Duplicate", icon: Copy, run: actions.onDuplicate },
    ...(form.status === "published"
      ? [{ label: "Copy link", icon: Link2, run: actions.onCopyLink }]
      : []),
    { label: "Delete", icon: Trash2, run: actions.onDelete },
  ];

  return (
    <li className={`${GRID} rounded-xl bg-white px-4 py-3 shadow-sm ring-1 ring-neutral-200 hover:ring-neutral-400`}>
      <Link href={`/forms/${form.id}/edit`} className="flex min-w-0 items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-violet-200 text-sm font-medium">
          {form.title.slice(0, 1).toUpperCase()}
        </span>
        <span className="truncate font-medium">{form.title}</span>
      </Link>
      <Link href={`/forms/${form.id}/results`} className="text-sm text-neutral-600 hover:underline">{form.response_count || "-"}</Link>
      <span
        className={`w-fit rounded-full px-2 py-0.5 text-xs capitalize ${
          form.status === "published" ? "bg-emerald-100 text-emerald-800" : "bg-neutral-100 text-neutral-600"
        }`}
      >
        {form.status}
      </span>
      <span className="text-sm text-neutral-600">{formatDate(form.updated_at)}</span>
      <div className="relative">
        <button
          aria-label={`Actions for ${form.title}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleMenu();
          }}
          className="rounded p-1.5 hover:bg-neutral-100"
        >
          <MoreHorizontal size={18} />
        </button>
        {menuOpen && (
          <div className="absolute right-0 top-9 z-10 w-40 rounded-lg bg-white py-1 shadow-lg ring-1 ring-neutral-200">
            {items.map(({ label, icon: Icon, run }) => (
              <button
                key={label}
                onClick={run}
                className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-neutral-100 ${
                  label === "Delete" ? "text-red-600" : ""
                }`}
              >
                <Icon size={15} /> {label}
              </button>
            ))}
          </div>
        )}
      </div>
    </li>
  );
}

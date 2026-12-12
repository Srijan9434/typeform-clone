"use client";

// Try the form exactly as a respondent sees it. Nothing is saved.
import { X } from "lucide-react";
import { useEffect } from "react";
import { FormPlayer } from "@/components/respondent/FormPlayer";
import type { FormDetail } from "@/lib/types";

export function PreviewModal({ form, onClose }: { form: FormDetail; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div role="dialog" aria-label="Preview" className="fixed inset-0 z-50 bg-white">
      <FormPlayer form={form} onSubmit={async () => {}} />
      <button onClick={onClose} className="absolute right-4 top-4 z-20 flex items-center gap-2 rounded-lg bg-[#3c323e] px-3 py-2 text-sm text-white">
        <X size={16} /> Close preview
      </button>
    </div>
  );
}

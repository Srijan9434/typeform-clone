"use client";

// Pick the colours of the form.
import { Modal } from "@/components/ui/Modal";
import { THEMES } from "@/lib/themes";

interface DesignModalProps {
  current: string;
  onPick: (name: string) => void;
  onClose: () => void;
}

export function DesignModal({ current, onPick, onClose }: DesignModalProps) {
  return (
    <Modal title="Design" onClose={onClose}>
      <div className="grid grid-cols-2 gap-3">
        {Object.entries(THEMES).map(([name, theme]) => (
          <button
            key={name}
            aria-pressed={current === name}
            onClick={() => onPick(name)}
            style={{ background: theme.bg, color: theme.text }}
            className={`rounded-xl border p-4 text-left ${current === name ? "border-neutral-900 ring-2 ring-neutral-900" : "border-neutral-200"}`}
          >
            <span className="block text-sm">{theme.label}</span>
            <span className="mt-3 block h-3 w-12 rounded" style={{ background: theme.accent }} />
          </button>
        ))}
      </div>
    </Modal>
  );
}

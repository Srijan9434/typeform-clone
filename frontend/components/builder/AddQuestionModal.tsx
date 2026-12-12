import { CreditCard, Upload } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { QUESTION_TYPES } from "@/lib/questionTypes";
import type { QuestionType } from "@/lib/types";

export function AddQuestionModal({ onClose, onAdd }: { onClose: () => void; onAdd: (type: QuestionType) => void }) {
  const row = "flex items-center gap-3 rounded-lg p-2 text-left text-sm";

  return (
    <Modal title="Add content" onClose={onClose}>
      <div className="grid grid-cols-2 gap-1">
        {(Object.keys(QUESTION_TYPES) as QuestionType[]).map((type) => {
          const { label, icon: Icon, color } = QUESTION_TYPES[type];
          return (
            <button key={type} onClick={() => onAdd(type)} className={`${row} hover:bg-neutral-100`}>
              <span className={`rounded p-1.5 ${color}`}>
                <Icon size={15} />
              </span>
              {label}
            </button>
          );
        })}
        {[
          { label: "Payment", icon: CreditCard },
          { label: "File Upload", icon: Upload },
        ].map(({ label, icon: Icon }) => (
          <div key={label} className={`${row} text-neutral-400`}>
            <span className="rounded bg-neutral-100 p-1.5">
              <Icon size={15} />
            </span>
            {label} (soon)
          </div>
        ))}
      </div>
    </Modal>
  );
}

"use client";

// The left sidebar: every question, reorderable by dragging.
import { closestCenter, DndContext, type DragEndEvent, KeyboardSensor, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Copy, Trash2 } from "lucide-react";
import { QUESTION_TYPES } from "@/lib/questionTypes";
import type { Question } from "@/lib/types";

interface ListProps {
  questions: Question[];
  selectedId: string;
  onSelect: (id: string) => void;
  onReorder: (questions: Question[]) => void;
  onDuplicate: (question: Question) => void;
  onDelete: (id: string) => void;
}

export function QuestionList({ questions, onReorder, ...rest }: ListProps) {
  const sensors = useSensors(
    // Drag starts only after moving 5px, so a normal click still selects.
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function handleDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return;
    const from = questions.findIndex((q) => q.id === active.id);
    const to = questions.findIndex((q) => q.id === over.id);
    onReorder(arrayMove(questions, from, to));
  }

  return (
    <DndContext id="questions" sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={questions.map((q) => q.id)} strategy={verticalListSortingStrategy}>
        <ul className="space-y-1">
          {questions.map((question, index) => (
            <QuestionItem key={question.id} question={question} number={index + 1} {...rest} />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}

type ItemProps = Pick<ListProps, "selectedId" | "onSelect" | "onDuplicate" | "onDelete"> & {
  question: Question;
  number: number;
};

function QuestionItem({ question, number, selectedId, onSelect, onDuplicate, onDelete }: ItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: question.id });
  const { icon: Icon, color } = QUESTION_TYPES[question.type];

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={`group flex items-center rounded-lg pr-1 ${
        question.id === selectedId ? "bg-neutral-200/70" : "hover:bg-neutral-100"
      }`}
    >
      <div
        {...attributes}
        {...listeners}
        onClick={() => onSelect(question.id)}
        className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 p-2"
      >
        <span className={`flex h-6 w-12 shrink-0 items-center justify-between rounded px-1.5 text-xs ${color}`}>
          <Icon size={13} /> {number}
        </span>
        <span className="truncate text-xs">{question.title || "..."}</span>
      </div>
      <button aria-label="Duplicate question" onClick={() => onDuplicate(question)} className="p-1 opacity-0 group-hover:opacity-100 focus:opacity-100">
        <Copy size={13} />
      </button>
      <button aria-label="Delete question" onClick={() => onDelete(question.id)} className="p-1 opacity-0 group-hover:opacity-100 focus:opacity-100">
        <Trash2 size={13} />
      </button>
    </li>
  );
}

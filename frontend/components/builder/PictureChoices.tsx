"use client";

// Picture choices: one tile per choice. Pictures are shrunk in the browser and saved with the question.
import { ImagePlus, Plus, X } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import { newId } from "@/lib/questionTypes";
import type { Question } from "@/lib/types";

const MAX_SIDE = 240; // pixels, which keeps each picture small enough to save

async function shrink(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d")!;
  // JPEG has no transparency, so paint white first.
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.7);
}

export function PictureChoices({ question, onChange }: { question: Question; onChange: (changes: Partial<Question>) => void }) {
  const toast = useToast();
  const { options } = question;
  const images = (question.settings.images ?? {}) as Record<string, string>;

  async function upload(id: string, number: number, file: File) {
    try {
      const url = await shrink(file);
      onChange({
        // A choice needs a name to be shown, so give it one if it has none.
        options: options.map((o) => (o.id === id && !o.label ? { ...o, label: `Choice ${number}` } : o)),
        settings: { ...question.settings, images: { ...images, [id]: url } },
      });
    } catch {
      toast("Could not read that image");
    }
  }

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        {options.map((option, index) => (
          <div key={option.id} className="relative w-44 rounded-lg border border-(--fg)/10 bg-(--fg)/5 p-2">
            <label className="flex aspect-[4/3] cursor-pointer items-center justify-center overflow-hidden rounded bg-(--fg)/10 focus-within:ring-2 focus-within:ring-(--accent)">
              {images[option.id] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={images[option.id]} alt="" className="h-full w-full object-cover" />
              ) : (
                <ImagePlus size={32} strokeWidth={1.5} />
              )}
              <input
                type="file"
                accept="image/*"
                aria-label={`Upload image for choice ${index + 1}`}
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (file) upload(option.id, index + 1, file);
                }}
              />
            </label>
            <div className="mt-2 flex items-center gap-2">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded border border-(--accent)/40 text-xs">
                {String.fromCharCode(65 + (index % 26))}
              </span>
              <input
                value={option.label}
                maxLength={500}
                onChange={(e) => onChange({ options: options.map((o) => (o.id === option.id ? { ...o, label: e.target.value } : o)) })}
                placeholder={`Choice ${index + 1}`}
                className="min-w-0 flex-1 bg-transparent text-sm outline-none"
              />
            </div>
            {options.length > 1 && (
              <button
                aria-label="Remove choice"
                onClick={() => onChange({ options: options.filter((o) => o.id !== option.id) })}
                className="absolute right-1 top-1 rounded-full bg-(--bg) p-1 shadow"
              >
                <X size={14} />
              </button>
            )}
          </div>
        ))}
      </div>
      <button onClick={() => onChange({ options: [...options, { id: newId(), label: "" }] })} className="mt-3 flex items-center gap-1 text-sm underline">
        <Plus size={14} /> Add choice
      </button>
    </div>
  );
}

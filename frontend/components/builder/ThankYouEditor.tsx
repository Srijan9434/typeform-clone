import type { FormDetail } from "@/lib/types";

export function ThankYouEditor({ form, onSave }: { form: FormDetail; onSave: (changes: Partial<FormDetail>) => void }) {
  return (
    <div className="w-full max-w-xl px-8 text-center">
      <input
        defaultValue={form.thankyou_title}
        maxLength={200}
        onBlur={(e) => onSave({ thankyou_title: e.target.value })}
        placeholder="Say thank you"
        className="w-full text-center text-3xl outline-none"
      />
      <textarea
        defaultValue={form.thankyou_message}
        onBlur={(e) => onSave({ thankyou_message: e.target.value })}
        placeholder="Description (optional)"
        className="mt-3 w-full resize-none text-center text-neutral-500 outline-none [field-sizing:content]"
      />
    </div>
  );
}

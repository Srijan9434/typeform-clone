import type { FormDetail } from "@/lib/types";

interface WelcomeEditorProps {
  form: FormDetail;
  onSave: (changes: Partial<FormDetail>) => void;
  onRemove: () => void;
}

export function WelcomeEditor({ form, onSave, onRemove }: WelcomeEditorProps) {
  const save = (key: string, value: string) => onSave({ theme: { ...form.theme, [key]: value } });
  const field = "w-full bg-transparent text-center outline-none";

  return (
    <div className="my-auto w-full max-w-xl px-8 py-6 text-center">
      <input
        aria-label="Welcome title"
        defaultValue={form.theme.welcome_title}
        maxLength={200}
        onBlur={(e) => save("welcome_title", e.target.value)}
        placeholder="Welcome!"
        className={`${field} text-3xl`}
      />
      <textarea
        aria-label="Welcome description"
        defaultValue={form.theme.welcome_message}
        maxLength={1000}
        onBlur={(e) => save("welcome_message", e.target.value)}
        placeholder="Description (optional)"
        className={`${field} mt-3 resize-none opacity-70 [field-sizing:content]`}
      />
      <input
        aria-label="Button text"
        defaultValue={form.theme.welcome_button}
        maxLength={24}
        onBlur={(e) => save("welcome_button", e.target.value)}
        placeholder="Start"
        className="mt-6 w-40 rounded bg-(--accent) px-3 py-2 text-center text-xl text-(--on-accent) outline-none placeholder:text-(--on-accent)/70"
      />
      <button onClick={onRemove} className="mx-auto mt-6 block text-sm underline opacity-70">
        Remove welcome screen
      </button>
    </div>
  );
}

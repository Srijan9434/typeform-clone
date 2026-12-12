"use client";

import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import type { FormDetail } from "@/lib/types";

interface ShareModalProps {
  form: FormDetail;
  onClose: () => void;
  onPublish: () => void;
  onUnpublish: () => void;
}

export function ShareModal({ form, onClose, onPublish, onUnpublish }: ShareModalProps) {
  const toast = useToast();
  const link = `${window.location.origin}/to/${form.slug}`;

  if (form.status !== "published") {
    return (
      <Modal title="Share your form" onClose={onClose}>
        <p className="text-sm text-neutral-600">Publish the form to get a public link.</p>
        <button onClick={onPublish} className="mt-4 rounded-lg bg-neutral-900 px-4 py-2 text-sm text-white">
          Publish
        </button>
      </Modal>
    );
  }

  return (
    <Modal title="Your form is live" onClose={onClose}>
      <p className="text-sm text-neutral-600">Anyone with this link can answer. No login needed.</p>
      <div className="mt-4 flex gap-2">
        <input readOnly value={link} className="min-w-0 flex-1 rounded-lg border border-neutral-300 px-3 py-2 text-sm" />
        <button
          onClick={async () => {
            await navigator.clipboard.writeText(link);
            toast("Link copied");
          }}
          className="rounded-lg bg-neutral-900 px-4 py-2 text-sm text-white"
        >
          Copy
        </button>
      </div>
      <p className="mt-4 text-sm text-neutral-400">Embed and email sharing: coming soon.</p>
      <button onClick={onUnpublish} className="mt-4 text-sm text-red-600 underline">
        Unpublish
      </button>
    </Modal>
  );
}

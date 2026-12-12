"use client";

import { useToast } from "@/components/ui/Toast";

const APPS = ["Google Sheets", "Excel", "Slack", "Zapier", "HubSpot", "Webhooks"];

export function ConnectView() {
  const toast = useToast();

  return (
    <div className="flex-1 overflow-y-auto rounded-xl bg-[#f7f7f8] p-8">
      <h2 className="text-xl">Connect your form</h2>
      <p className="mt-1 text-sm text-neutral-500">Integrations and webhooks are coming soon.</p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {APPS.map((app) => (
          <div key={app} className="flex items-center justify-between rounded-xl border border-neutral-200 bg-white p-4 text-sm">
            {app}
            <button onClick={() => toast(`${app} is coming soon`)} className="rounded-lg border border-neutral-200 px-3 py-1">
              Connect
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

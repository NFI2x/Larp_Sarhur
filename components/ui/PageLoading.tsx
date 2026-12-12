"use client";

import { useI18n } from "@/lib/i18n";

export function PageLoading() {
  const { t } = useI18n();
  return (
    <div className="grid flex-1 place-items-center px-6 py-16">
      <div className="flex flex-col items-center gap-3">
        <div
          className="h-10 w-10 animate-spin rounded-full border-4 border-rose-100 border-t-[var(--rose)]"
          aria-hidden
        />
        <p className="text-sm text-zinc-500">{t.loading}</p>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n";

export function MatchModal({
  name,
  photoUrl,
  matchId,
  onClose,
}: {
  name: string;
  photoUrl: string | null;
  matchId: string;
  onClose: () => void;
}) {
  const { t } = useI18n();
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="match-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
    >
      <div className="flex w-full max-w-sm flex-col items-center rounded-3xl bg-[#1c1220]/95 p-6 text-center text-white shadow-2xl ring-1 ring-white/10 sm:p-8">
        <p id="match-title" className="text-3xl font-black tracking-tight sm:text-4xl">
          {t.itsAMatch}
        </p>
        {photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={photoUrl}
            alt={name}
            className="mt-6 h-28 w-28 rounded-full object-cover ring-4 ring-[var(--rose)] sm:h-32 sm:w-32"
          />
        ) : null}
        <p className="mt-4 text-lg font-medium">{name}</p>
        <Link
          href={`/student/chat/${matchId}`}
          className="mt-7 w-full rounded-full bg-[var(--rose)] py-3 font-semibold transition hover:opacity-95"
        >
          {t.startChat}
        </Link>
        <button
          type="button"
          onClick={onClose}
          className="mt-3 w-full rounded-full bg-white/10 py-3 font-medium transition hover:bg-white/20"
        >
          {t.keepSwiping}
        </button>
      </div>
    </div>
  );
}

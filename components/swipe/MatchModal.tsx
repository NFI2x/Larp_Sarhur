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
      aria-labelledby="match-title"
      className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-black/70 px-6 text-center text-white"
    >
      <p id="match-title" className="text-4xl font-black tracking-tight">
        {t.itsAMatch}
      </p>
      {photoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={photoUrl}
          alt={name}
          className="mt-6 h-32 w-32 rounded-full object-cover ring-4 ring-[var(--rose)]"
        />
      ) : null}
      <p className="mt-4 text-lg">{name}</p>
      <Link
        href={`/student/chat/${matchId}`}
        className="mt-8 w-full rounded-full bg-[var(--rose)] py-3 font-semibold"
      >
        {t.startChat}
      </Link>
      <button
        type="button"
        onClick={onClose}
        className="mt-3 w-full rounded-full bg-white/10 py-3"
      >
        {t.keepSwiping}
      </button>
    </div>
  );
}

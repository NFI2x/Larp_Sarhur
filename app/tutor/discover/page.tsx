"use client";

import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useI18n } from "@/lib/i18n";
import { tagLabel } from "@/lib/tags";

export default function TutorInterestedPage() {
  const { t } = useI18n();
  const interested = useQuery(api.matches.listInterested);
  const accept = useMutation(api.matches.accept);
  const decline = useMutation(api.matches.decline);

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-5 sm:px-6 sm:py-8 lg:px-8">
      <h1 className="text-2xl font-bold sm:text-3xl">{t.interested}</h1>
      <p className="mt-1 text-sm text-zinc-500 sm:text-base">
        {t.interestedHint}
      </p>
      {interested === undefined ? (
        <p className="mt-8 text-zinc-500">{t.loading}</p>
      ) : interested.length === 0 ? (
        <p className="mt-8 text-zinc-500">{t.noInterested}</p>
      ) : (
        <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {interested.map((row) => (
            <li
              key={row.matchId}
              className="flex flex-col justify-between rounded-2xl border border-rose-100/80 bg-white p-4 shadow-xs sm:p-5"
            >
              <div>
                <p className="text-base font-semibold">{row.displayName}</p>
                <p className="mt-1.5 text-sm text-zinc-500">
                  {row.interestTags.length > 0
                    ? row.interestTags.map((tag) => tagLabel(t, tag)).join(" · ")
                    : t.noTags}
                </p>
              </div>
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  className="flex-1 rounded-full bg-[var(--rose)] py-2 text-sm font-semibold text-white transition hover:opacity-95"
                  onClick={() => void accept({ matchId: row.matchId })}
                >
                  {t.accept}
                </button>
                <button
                  type="button"
                  className="flex-1 rounded-full bg-zinc-100 py-2 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-200"
                  onClick={() => void decline({ matchId: row.matchId })}
                >
                  {t.decline}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

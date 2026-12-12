"use client";

import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { PageLoading } from "@/components/ui/PageLoading";
import { useI18n } from "@/lib/i18n";
import { tagLabel } from "@/lib/tags";

export default function TutorInterestedPage() {
  const { t } = useI18n();
  const interested = useQuery(api.matches.listInterested);
  const accept = useMutation(api.matches.accept);
  const decline = useMutation(api.matches.decline);

  return (
    <main className="flex-1 px-4 py-4">
      <h1 className="text-xl font-bold">{t.interested}</h1>
      <p className="mt-1 text-sm text-zinc-500">{t.interestedHint}</p>
      {interested === undefined ? (
        <PageLoading />
      ) : interested.length === 0 ? (
        <p className="mt-8 text-zinc-500">{t.noInterested}</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {interested.map((row) => (
            <li key={row.matchId} className="rounded-2xl bg-white p-4">
              <p className="font-semibold">{row.displayName}</p>
              <p className="mt-1 text-sm text-zinc-500">
                {row.interestTags.length > 0
                  ? row.interestTags.map((tag) => tagLabel(t, tag)).join(" · ")
                  : t.noTags}
              </p>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  className="flex-1 rounded-full bg-[var(--rose)] py-2 text-sm font-semibold text-white"
                  onClick={() => void accept({ matchId: row.matchId })}
                >
                  {t.accept}
                </button>
                <button
                  type="button"
                  className="flex-1 rounded-full bg-zinc-100 py-2 text-sm font-semibold"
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

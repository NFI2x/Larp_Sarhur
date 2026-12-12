"use client";

import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { PageLoading } from "@/components/ui/PageLoading";
import { useI18n } from "@/lib/i18n";
import { tagLabel } from "@/lib/tags";

export default function TutorMatchesPage() {
  const { t } = useI18n();
  const matches = useQuery(api.matches.listMine);

  return (
    <main className="flex-1 px-4 py-4">
      <h1 className="text-xl font-bold">{t.matches}</h1>
      {matches === undefined ? (
        <PageLoading />
      ) : matches.length === 0 ? (
        <p className="mt-8 text-zinc-500">{t.noTutorMatches}</p>
      ) : (
        <ul className="mt-4 space-y-2">
          {matches.map((m) => (
            <li key={m.matchId}>
              <Link
                href={`/tutor/chat/${m.matchId}`}
                className="flex items-center gap-3 rounded-2xl bg-white p-3"
              >
                <div className="grid h-12 w-12 place-items-center rounded-full bg-rose-100 text-sm font-semibold text-[var(--rose)]">
                  {m.displayName.slice(0, 1)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{m.displayName}</p>
                  <p className="truncate text-sm text-zinc-500">
                    {m.lastMessage ??
                      (m.subjects.length > 0
                        ? m.subjects.map((s) => tagLabel(t, s)).join(" · ")
                        : t.emptyInbox)}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

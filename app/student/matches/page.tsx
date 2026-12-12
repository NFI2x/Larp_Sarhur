"use client";

import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { PageLoading } from "@/components/ui/PageLoading";
import { useI18n } from "@/lib/i18n";

export default function MatchesPage() {
  const { t } = useI18n();
  const matches = useQuery(api.matches.listMine);

  return (
    <main className="flex-1 px-4 py-4">
      <h1 className="text-xl font-bold">{t.matches}</h1>
      {matches === undefined ? (
        <PageLoading />
      ) : matches.length === 0 ? (
        <p className="mt-8 text-zinc-500">{t.noMatches}</p>
      ) : (
        <ul className="mt-4 space-y-2">
          {matches.map((m) => (
            <li key={m.matchId}>
              {m.status === "PENDING" ? (
                <div className="flex items-center gap-3 rounded-2xl bg-white p-3">
                  {m.photoUrl ? (
                    <img
                      src={m.photoUrl}
                      alt=""
                      className="h-12 w-12 rounded-full object-cover"
                    />
                  ) : (
                    <div className="h-12 w-12 rounded-full bg-rose-100" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{m.displayName}</p>
                    <p className="truncate text-sm text-zinc-500">
                      {t.waitingTutor}
                    </p>
                  </div>
                </div>
              ) : (
                <Link
                  href={`/student/chat/${m.matchId}`}
                  className="flex items-center gap-3 rounded-2xl bg-white p-3"
                >
                  {m.photoUrl ? (
                    <img
                      src={m.photoUrl}
                      alt=""
                      className="h-12 w-12 rounded-full object-cover"
                    />
                  ) : (
                    <div className="h-12 w-12 rounded-full bg-rose-100" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{m.displayName}</p>
                    <p className="truncate text-sm text-zinc-500">
                      {m.lastMessage ?? m.subjects.join(" · ")}
                    </p>
                  </div>
                </Link>
              )}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

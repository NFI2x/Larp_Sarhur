"use client";

import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useI18n } from "@/lib/i18n";

export default function MatchesPage() {
  const { t } = useI18n();
  const matches = useQuery(api.matches.listMine);

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-5 sm:px-6 sm:py-8 lg:px-8">
      <h1 className="text-2xl font-bold sm:text-3xl">{t.matches}</h1>
      {matches === undefined ? (
        <p className="mt-8 text-zinc-500">{t.loading}</p>
      ) : matches.length === 0 ? (
        <p className="mt-8 text-zinc-500">{t.noMatches}</p>
      ) : (
        <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {matches.map((m) => (
            <li key={m.matchId}>
              {m.status === "PENDING" ? (
                <div className="flex items-center gap-3.5 rounded-2xl border border-rose-100/80 bg-white/80 p-3.5 shadow-xs sm:p-4">
                  {m.photoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={m.photoUrl}
                      alt=""
                      className="h-12 w-12 shrink-0 rounded-full object-cover opacity-80 sm:h-14 sm:w-14"
                    />
                  ) : (
                    <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-rose-100 text-sm font-semibold text-[var(--rose)] sm:h-14 sm:w-14">
                      {m.displayName.slice(0, 1).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{m.displayName}</p>
                    <p className="truncate text-sm text-zinc-500">
                      {t.waitingTutor}
                    </p>
                  </div>
                </div>
              ) : (
                <Link
                  href={`/student/chat/${m.matchId}`}
                  className="flex items-center gap-3.5 rounded-2xl border border-rose-100/80 bg-white p-3.5 shadow-xs transition hover:border-rose-200 hover:shadow-md sm:p-4"
                >
                  {m.photoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={m.photoUrl}
                      alt=""
                      className="h-12 w-12 shrink-0 rounded-full object-cover sm:h-14 sm:w-14"
                    />
                  ) : (
                    <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-rose-100 text-sm font-semibold text-[var(--rose)] sm:h-14 sm:w-14">
                      {m.displayName.slice(0, 1).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{m.displayName}</p>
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

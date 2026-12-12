"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { MatchModal } from "@/components/swipe/MatchModal";
import { SwipeDeck } from "@/components/swipe/SwipeDeck";
import { useI18n } from "@/lib/i18n";
import { tagLabel } from "@/lib/tags";

export default function DiscoverPage() {
  const { t } = useI18n();
  const [subject, setSubject] = useState<string>("");
  const [maxPrice, setMaxPrice] = useState<number | "">("");
  const [mode, setMode] = useState<"" | "online" | "onsite" | "both">("");
  const [pendingMatch, setPendingMatch] = useState<Id<"matches"> | null>(null);
  const [dismissed, setDismissed] = useState(false);

  const me = useQuery(api.users.currentUser);
  const isStudent = me?.role === "student";
  const subjects = useQuery(api.tutors.subjects, isStudent ? {} : "skip") ?? [];
  const tutors = useQuery(
    api.tutors.listDiscover,
    isStudent
      ? {
          subject: subject || undefined,
          maxPrice: maxPrice === "" ? undefined : maxPrice,
          mode: mode || undefined,
        }
      : "skip",
  );
  const swipe = useMutation(api.swipes.swipe);
  const pending = useQuery(
    api.matches.watchPending,
    pendingMatch ? { matchId: pendingMatch } : "skip",
  );

  const showMatch =
    !dismissed && pending?.status === "ACCEPTED" && pendingMatch;

  return (
    <div className="relative mx-auto flex h-full min-h-0 w-full max-w-5xl flex-1 flex-col px-4 pt-3 sm:px-6 sm:pt-5 lg:px-8">
      <header className="flex shrink-0 flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <h1 className="text-xl font-bold sm:text-2xl md:hidden">
            {t.appName}
          </h1>
          <h1 className="hidden text-2xl font-bold md:block sm:text-3xl">
            {t.discover}
          </h1>
          <Link
            href="/onboarding/interests"
            className="mt-1 inline-flex max-w-full flex-wrap items-center gap-1.5 rounded-full bg-white/80 px-2.5 py-1 text-xs text-zinc-600 ring-1 ring-rose-100 transition hover:bg-rose-50 hover:text-[var(--rose)]"
          >
            <span className="truncate">
              {me?.interestTags && me.interestTags.length > 0
                ? me.interestTags.map((tag) => tagLabel(t, tag)).join(" · ")
                : t.pickInterests}
            </span>
            <span aria-hidden className="text-[var(--rose)]">
              ✎
            </span>
          </Link>
        </div>
        <div className="grid grid-cols-3 gap-1.5 text-xs sm:flex sm:flex-wrap sm:gap-2 sm:text-sm">
          <select
            aria-label={t.allSubjects}
            className="min-w-0 truncate rounded-full border border-rose-100 bg-white px-2.5 py-2 shadow-xs sm:px-3.5"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          >
            <option value="">{t.allSubjects}</option>
            {subjects.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            aria-label={t.anyPrice}
            className="min-w-0 truncate rounded-full border border-rose-100 bg-white px-2.5 py-2 shadow-xs sm:px-3.5"
            value={maxPrice}
            onChange={(e) =>
              setMaxPrice(e.target.value === "" ? "" : Number(e.target.value))
            }
          >
            <option value="">{t.anyPrice}</option>
            <option value="400">≤ 400</option>
            <option value="500">≤ 500</option>
            <option value="700">≤ 700</option>
          </select>
          <select
            aria-label={t.anyMode}
            className="min-w-0 truncate rounded-full border border-rose-100 bg-white px-2.5 py-2 shadow-xs sm:px-3.5"
            value={mode}
            onChange={(e) =>
              setMode(e.target.value as "" | "online" | "onsite" | "both")
            }
          >
            <option value="">{t.anyMode}</option>
            <option value="online">{t.online}</option>
            <option value="onsite">{t.onsite}</option>
            <option value="both">{t.both}</option>
          </select>
        </div>
      </header>
      {tutors === undefined ? (
        <div className="grid flex-1 place-items-center text-zinc-500">
          {t.loading}
        </div>
      ) : (
        <SwipeDeck
          tutors={tutors}
          onSwipe={async (tutorId, direction) => {
            setDismissed(false);
            const result = await swipe({
              tutorId: tutorId as Id<"users">,
              direction,
            });
            if (result) setPendingMatch(result.matchId);
          }}
        />
      )}
      {showMatch && pending ? (
        <MatchModal
          name={pending.displayName}
          photoUrl={pending.photoUrl}
          matchId={pending.matchId}
          onClose={() => setDismissed(true)}
        />
      ) : null}
    </div>
  );
}

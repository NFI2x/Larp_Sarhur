"use client";

import { useState } from "react";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { PageLoading } from "@/components/ui/PageLoading";
import { MatchModal } from "@/components/swipe/MatchModal";
import { SwipeDeck } from "@/components/swipe/SwipeDeck";
import { useI18n } from "@/lib/i18n";
import { tagLabel, withoutGys } from "@/lib/tags";

export default function DiscoverPage() {
  const { t } = useI18n();
  const [subject, setSubject] = useState<string>("");
  const [maxPrice, setMaxPrice] = useState<number | "">("");
  const [mode, setMode] = useState<"" | "online" | "onsite" | "both">("");
  const [pendingMatch, setPendingMatch] = useState<Id<"matches"> | null>(null);
  const [dismissed, setDismissed] = useState(false);

  const { isAuthenticated } = useConvexAuth();
  const me = useQuery(api.users.currentUser, isAuthenticated ? {} : "skip");
  const canSwipe = isAuthenticated && me?.role === "student";
  const subjects = useQuery(api.tutors.subjects, canSwipe ? {} : "skip") ?? [];
  const tutors = useQuery(
    api.tutors.listDiscover,
    canSwipe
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
    <div className="relative flex min-h-0 flex-1 flex-col">
      <header className="px-4 pt-4">
        <h1 className="text-xl font-bold">{t.appName}</h1>
        {me?.interestTags && me.interestTags.length > 0 ? (
          <p className="mt-1 text-xs text-zinc-500">
            {withoutGys(me.interestTags)
              .map((tag) => tagLabel(t, tag))
              .join(" · ")}
          </p>
        ) : null}
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1 text-sm">
          <select
            aria-label={t.allSubjects}
            className="rounded-full bg-white px-3 py-2"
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
            className="rounded-full bg-white px-3 py-2"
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
            className="rounded-full bg-white px-3 py-2"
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
        <PageLoading />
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

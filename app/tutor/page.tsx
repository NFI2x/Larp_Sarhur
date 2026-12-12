"use client";

import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { PageLoading } from "@/components/ui/PageLoading";
import { formatMoney, useI18n } from "@/lib/i18n";
import { tagLabel } from "@/lib/tags";

export default function TutorHomePage() {
  const { t, locale } = useI18n();
  const mine = useQuery(api.tutors.mine);

  return (
    <main className="flex flex-1 flex-col px-4 py-4">
      <h1 className="text-xl font-bold">{t.yourProfile}</h1>
      {mine === undefined ? (
        <PageLoading />
      ) : mine === null ? (
        <Link
          href="/onboarding/tutor"
          className="mt-8 rounded-full bg-[var(--rose)] py-3 text-center font-semibold text-white"
        >
          {t.tutorSetup}
        </Link>
      ) : (
        <section className="mt-4 space-y-3 rounded-3xl bg-white p-5">
          <p className="text-xl font-semibold">{mine.displayName}</p>
          <p className="text-sm text-zinc-500">
            {mine.subjects.map((s) => tagLabel(t, s)).join(" · ")}
          </p>
          {mine.acceptsGys ? (
            <p className="text-sm font-medium text-emerald-700">{t.gysBadge}</p>
          ) : (
            <p className="font-semibold text-[var(--rose)]">
              {formatMoney(locale, mine.pricePerHour)}
              {t.perHour}
            </p>
          )}
          <p className="text-sm text-zinc-600">
            {t.accumulatedHours}:{" "}
            <span className="font-semibold text-zinc-900">
              {(mine.accumulatedMinutes / 60).toLocaleString(locale, {
                maximumFractionDigits: 1,
              })}{" "}
              {t.hoursUnit}
            </span>
          </p>
          {mine.bio ? <p className="text-sm text-zinc-700">{mine.bio}</p> : null}
          <Link
            href="/onboarding/tutor"
            className="inline-block rounded-full bg-[var(--rose)] px-4 py-2 text-sm font-semibold text-white"
          >
            {t.editProfile}
          </Link>
        </section>
      )}
      <p className="mt-6 text-sm text-zinc-500">{t.tutorLiveHint}</p>
    </main>
  );
}

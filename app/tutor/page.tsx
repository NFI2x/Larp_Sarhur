"use client";

import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { formatMoney, useI18n } from "@/lib/i18n";
import { tagLabel } from "@/lib/tags";

export default function TutorHomePage() {
  const { t, locale } = useI18n();
  const mine = useQuery(api.tutors.mine);

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-5 sm:px-6 sm:py-8 lg:px-8">
      <h1 className="text-2xl font-bold sm:text-3xl">{t.yourProfile}</h1>
      {mine === undefined ? (
        <p className="mt-6 text-zinc-500">{t.loading}</p>
      ) : mine === null ? (
        <div className="mt-6 rounded-3xl border border-rose-100/80 bg-white p-6 shadow-xs sm:p-8">
          <p className="text-sm text-zinc-600">{t.tutorSetupHint}</p>
          <Link
            href="/onboarding/tutor"
            className="mt-6 inline-block rounded-full bg-[var(--rose)] px-6 py-3 text-center text-sm font-semibold text-white transition hover:opacity-95"
          >
            {t.tutorSetup}
          </Link>
        </div>
      ) : (
        <section className="mt-6 space-y-4 rounded-3xl border border-rose-100/80 bg-white p-5 shadow-xs sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xl font-bold sm:text-2xl">{mine.displayName}</p>
              <p className="mt-1 text-sm text-zinc-500">
                {mine.subjects.map((s) => tagLabel(t, s)).join(" · ")}
              </p>
            </div>
            <p className="text-lg font-semibold text-[var(--rose)]">
              {formatMoney(locale, mine.pricePerHour)}
              {t.perHour}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs sm:text-sm">
            <span className="rounded-full bg-zinc-100 px-3 py-1 text-zinc-700">
              {mine.teachingMode === "online"
                ? t.online
                : mine.teachingMode === "onsite"
                  ? t.onsite
                  : t.both}
            </span>
            {mine.acceptsGys ? (
              <span className="rounded-full bg-emerald-50 px-3 py-1 font-medium text-emerald-700">
                {t.gysBadge}
              </span>
            ) : null}
          </div>
          {mine.bio ? (
            <p className="text-sm leading-relaxed text-zinc-700 sm:text-base">
              {mine.bio}
            </p>
          ) : null}
          <div className="pt-2">
            <Link
              href="/onboarding/tutor"
              className="inline-block rounded-full bg-[var(--rose)] px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-95"
            >
              {t.editProfile}
            </Link>
          </div>
        </section>
      )}
      <p className="mt-6 text-sm text-zinc-500">{t.tutorLiveHint}</p>
    </main>
  );
}

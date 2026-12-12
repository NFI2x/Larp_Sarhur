"use client";

import { Star } from "lucide-react";
import { formatMoney, useI18n } from "@/lib/i18n";

export type TutorCardData = {
  tutorId: string;
  displayName: string;
  subjects: string[];
  levels: string[];
  pricePerHour: number;
  rating: number;
  bio: string;
  teachingMode: "online" | "onsite" | "both";
  photoUrl: string | null;
  isOnline: boolean;
  acceptsGys: boolean;
};

export function TutorCard({ tutor }: { tutor: TutorCardData }) {
  const { t, locale } = useI18n();
  const mode =
    tutor.teachingMode === "online"
      ? t.online
      : tutor.teachingMode === "onsite"
        ? t.onsite
        : t.both;

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-[28px] border border-rose-100/70 bg-white shadow-xl">
      <div className="relative h-[44%] min-h-[160px] shrink-0 bg-rose-100 sm:h-[48%] sm:min-h-[210px]">
        {tutor.photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={tutor.photoUrl}
            alt={tutor.displayName}
            draggable={false}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="grid h-full w-full place-items-center bg-gradient-to-br from-rose-100 to-rose-200 text-5xl font-bold text-[var(--rose)]">
            {tutor.displayName.slice(0, 1).toUpperCase()}
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent p-4 text-white sm:p-5">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-semibold sm:text-2xl">
              {tutor.displayName}
            </h2>
            {tutor.isOnline ? (
              <span className="rounded-full bg-emerald-400 px-2 py-0.5 text-[10px] font-medium text-emerald-950">
                {t.online}
              </span>
            ) : null}
          </div>
          <p className="text-xs opacity-90 sm:text-sm">
            {tutor.subjects.join(" · ")}
          </p>
        </div>
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto p-4 sm:gap-3 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="inline-flex items-center gap-1 font-medium">
            <Star size={16} className="fill-amber-400 text-amber-400" />
            {tutor.rating.toFixed(1)}
          </span>
          <span className="font-semibold text-[var(--rose)]">
            {formatMoney(locale, tutor.pricePerHour)}
            {t.perHour}
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5 text-xs text-zinc-600 sm:text-sm">
          <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-zinc-700">
            {t.level}: {tutor.levels.join(", ")}
          </span>
          <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-zinc-700">
            {mode}
          </span>
          {tutor.acceptsGys ? (
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-medium text-emerald-700">
              {t.gysBadge}
            </span>
          ) : null}
        </div>
        <p className="text-sm leading-relaxed text-zinc-800">{tutor.bio}</p>
      </div>
    </article>
  );
}

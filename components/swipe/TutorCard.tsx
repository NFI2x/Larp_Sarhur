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
    <article className="flex h-full flex-col overflow-hidden rounded-[28px] bg-white shadow-xl">
      <div className="relative h-[46%] min-h-[220px] bg-rose-100">
        {tutor.photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={tutor.photoUrl}
            alt={tutor.displayName}
            className="h-full w-full object-cover"
          />
        ) : null}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4 text-white">
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-semibold">{tutor.displayName}</h2>
            {tutor.isOnline ? (
              <span className="rounded-full bg-emerald-400 px-2 py-0.5 text-[10px] font-medium text-emerald-950">
                {t.online}
              </span>
            ) : null}
          </div>
          <p className="text-sm opacity-90">{tutor.subjects.join(" · ")}</p>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-center justify-between text-sm">
          <span className="inline-flex items-center gap-1 font-medium">
            <Star size={16} className="fill-amber-400 text-amber-400" />
            {tutor.rating.toFixed(1)}
          </span>
          <span className="font-semibold text-[var(--rose)]">
            {formatMoney(locale, tutor.pricePerHour)}
            {t.perHour}
            {tutor.acceptsGys ? ` · ${t.gysBadge}` : ""}
          </span>
        </div>
        <p className="text-sm text-zinc-600">
          {t.level}: {tutor.levels.join(", ")}
        </p>
        <p className="text-sm text-zinc-600">{mode}</p>
        <p className="text-sm leading-relaxed text-zinc-800">{tutor.bio}</p>
      </div>
    </article>
  );
}

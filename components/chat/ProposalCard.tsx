"use client";

import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { formatDateTime } from "@/lib/dates";
import { formatMoney, useI18n } from "@/lib/i18n";

export function ProposalCard({ appointmentId }: { appointmentId: Id<"appointments"> }) {
  const { t, locale } = useI18n();
  const appointments = useQuery(api.appointments.listMine);
  const respond = useMutation(api.appointments.respond);
  const appt = appointments?.find((a) => a._id === appointmentId);
  if (!appt) return null;

  return (
    <div className="min-w-[210px] rounded-2xl border border-rose-100 bg-white p-3 text-left text-zinc-900 shadow-xs sm:min-w-[260px] sm:p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-[var(--rose)]">
        {t.proposal}
      </p>
      <dl className="mt-2 space-y-1.5 text-xs sm:text-sm">
        <div className="flex flex-wrap justify-between gap-x-3 gap-y-0.5">
          <dt className="text-zinc-500">{t.subject}</dt>
          <dd className="font-medium text-right">{appt.subject}</dd>
        </div>
        <div className="flex flex-wrap justify-between gap-x-3 gap-y-0.5">
          <dt className="text-zinc-500">{t.when}</dt>
          <dd className="text-right">{formatDateTime(locale, appt.startAt)}</dd>
        </div>
        <div className="flex flex-wrap justify-between gap-x-3 gap-y-0.5">
          <dt className="text-zinc-500">{t.duration}</dt>
          <dd className="text-right">
            {appt.durationMin} {t.minutes}
          </dd>
        </div>
        <div className="flex flex-wrap justify-between gap-x-3 gap-y-0.5">
          <dt className="text-zinc-500">{t.where}</dt>
          <dd className="max-w-full truncate text-right">{appt.location}</dd>
        </div>
        <div className="flex flex-wrap justify-between gap-x-3 gap-y-0.5">
          <dt className="text-zinc-500">{t.price}</dt>
          <dd className="font-semibold text-right">{formatMoney(locale, appt.price)}</dd>
        </div>
      </dl>
      {appt.status === "proposed" ? (
        <div className="mt-3 flex gap-2">
          <button
            type="button"
            className="flex-1 rounded-full bg-[var(--rose)] py-2 text-xs font-semibold text-white transition hover:opacity-95 sm:text-sm"
            onClick={() =>
              void respond({ appointmentId, decision: "accepted" })
            }
          >
            {t.accept}
          </button>
          <button
            type="button"
            className="flex-1 rounded-full bg-zinc-100 py-2 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-200 sm:text-sm"
            onClick={() =>
              void respond({ appointmentId, decision: "declined" })
            }
          >
            {t.decline}
          </button>
        </div>
      ) : (
        <p className="mt-2.5 text-xs font-medium text-zinc-500">
          {appt.status === "accepted"
            ? t.statusAccepted
            : appt.status === "declined"
              ? t.statusDeclined
              : t.statusCancelled}
        </p>
      )}
    </div>
  );
}

"use client";

import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { formatDateTime } from "@/lib/dates";
import { formatMoney, useI18n } from "@/lib/i18n";

export function ProposalCard({ appointmentId }: { appointmentId: Id<"appointments"> }) {
  const { t, locale } = useI18n();
  const appt = useQuery(api.appointments.get, { appointmentId });
  const respond = useMutation(api.appointments.respond);
  if (!appt) return null;

  return (
    <div className="rounded-2xl border border-rose-100 bg-white p-3 text-left shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wide text-[var(--rose)]">
        {t.proposal}
      </p>
      <dl className="mt-2 space-y-1 text-sm">
        <div className="flex justify-between gap-3">
          <dt className="text-zinc-500">{t.subject}</dt>
          <dd>{appt.subject}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-zinc-500">{t.when}</dt>
          <dd>{formatDateTime(locale, appt.startAt)}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-zinc-500">{t.duration}</dt>
          <dd>
            {appt.durationMin} {t.minutes}
          </dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-zinc-500">{t.where}</dt>
          <dd className="truncate text-right">{appt.location}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-zinc-500">{t.price}</dt>
          <dd>
            {appt.price === 0 ? t.free : formatMoney(locale, appt.price)}
          </dd>
        </div>
      </dl>
      {appt.status === "proposed" && appt.canRespond ? (
        <div className="mt-3 flex gap-2">
          <button
            type="button"
            className="flex-1 rounded-full bg-[var(--rose)] py-2 text-sm text-white"
            onClick={() =>
              void respond({ appointmentId, decision: "accepted" })
            }
          >
            {t.accept}
          </button>
          <button
            type="button"
            className="flex-1 rounded-full bg-zinc-100 py-2 text-sm"
            onClick={() =>
              void respond({ appointmentId, decision: "declined" })
            }
          >
            {t.decline}
          </button>
        </div>
      ) : (
        <p className="mt-2 text-xs text-zinc-500">
          {appt.status === "accepted"
            ? t.statusAccepted
            : appt.status === "declined"
              ? t.statusDeclined
              : appt.status === "cancelled"
                ? t.statusCancelled
                : t.statusProposed}
        </p>
      )}
    </div>
  );
}

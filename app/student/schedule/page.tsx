"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { PageLoading } from "@/components/ui/PageLoading";
import { formatDateTime } from "@/lib/dates";
import { formatMoney, useI18n } from "@/lib/i18n";

export default function SchedulePage() {
  const { t, locale } = useI18n();
  const appointments = useQuery(api.appointments.listMine);

  return (
    <main className="flex-1 px-4 py-4">
      <h1 className="text-xl font-bold">{t.schedule}</h1>
      {appointments === undefined ? (
        <PageLoading />
      ) : appointments.length === 0 ? (
        <p className="mt-8 text-zinc-500">{t.noAppointments}</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {appointments.map((a) => (
            <li key={a._id} className="rounded-2xl bg-white p-4">
              <p className="font-semibold">{a.tutorName}</p>
              <p className="text-sm text-zinc-600">{a.subject}</p>
              <p className="mt-1 text-sm">{formatDateTime(locale, a.startAt)}</p>
              <p className="text-sm">
                {a.durationMin} {t.minutes} ·{" "}
                {a.price === 0 ? t.free : formatMoney(locale, a.price)}
              </p>
              <p className="mt-2 text-xs uppercase tracking-wide text-[var(--rose)]">
                {a.status === "proposed"
                  ? t.statusProposed
                  : a.status === "accepted"
                    ? t.statusAccepted
                    : a.status === "declined"
                      ? t.statusDeclined
                      : t.statusCancelled}
              </p>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { formatDateTime } from "@/lib/dates";
import { formatMoney, useI18n } from "@/lib/i18n";

export default function SchedulePage() {
  const { t, locale } = useI18n();
  const appointments = useQuery(api.appointments.listMine);

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-5 sm:px-6 sm:py-8 lg:px-8">
      <h1 className="text-2xl font-bold sm:text-3xl">{t.schedule}</h1>
      {appointments === undefined ? (
        <p className="mt-8 text-zinc-500">{t.loading}</p>
      ) : appointments.length === 0 ? (
        <p className="mt-8 text-zinc-500">{t.noAppointments}</p>
      ) : (
        <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {appointments.map((a) => (
            <li
              key={a._id}
              className="flex flex-col justify-between rounded-2xl border border-rose-100/80 bg-white p-4 shadow-xs sm:p-5"
            >
              <div>
                <p className="text-base font-semibold">{a.tutorName}</p>
                <p className="text-sm text-zinc-600">{a.subject}</p>
                <p className="mt-2 text-sm">{formatDateTime(locale, a.startAt)}</p>
                <p className="text-sm text-zinc-600">
                  {a.durationMin} {t.minutes} · {formatMoney(locale, a.price)}
                </p>
              </div>
              <p className="mt-3 inline-flex w-fit rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-[var(--rose)]">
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

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { requestBrowserNotifications } from "@/lib/browserNotifications";
import { useI18n } from "@/lib/i18n";

export default function NotificationsPage() {
  const { t } = useI18n();
  const notes = useQuery(api.notifications.listMine);
  const markAll = useMutation(api.notifications.markAllRead);
  const markRead = useMutation(api.notifications.markRead);
  const [perm, setPerm] = useState<string>("default");

  useEffect(() => {
    if ("Notification" in window) setPerm(Notification.permission);
  }, []);

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-5 sm:px-6 sm:py-8 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold sm:text-3xl">{t.notifications}</h1>
        <button
          type="button"
          className="rounded-full px-3 py-1 text-sm font-medium text-[var(--rose)] transition hover:bg-rose-50"
          onClick={() => void markAll({})}
        >
          {t.markAllRead}
        </button>
      </div>
      {perm === "default" ? (
        <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-rose-100/80 bg-white p-4 text-sm shadow-xs sm:flex-row sm:items-center sm:justify-between">
          <p>{t.enableNotifs}</p>
          <div className="flex shrink-0 gap-2">
            <button
              type="button"
              className="rounded-full bg-[var(--rose)] px-4 py-1.5 font-medium text-white transition hover:opacity-95"
              onClick={async () => {
                const next = await requestBrowserNotifications();
                setPerm(next);
              }}
            >
              {t.enableNotifsYes}
            </button>
            <button
              type="button"
              className="rounded-full bg-zinc-100 px-4 py-1.5 font-medium text-zinc-700 transition hover:bg-zinc-200"
              onClick={() => setPerm("denied")}
            >
              {t.enableNotifsNo}
            </button>
          </div>
        </div>
      ) : null}
      {notes === undefined ? (
        <p className="mt-8 text-zinc-500">{t.loading}</p>
      ) : notes.length === 0 ? (
        <p className="mt-8 text-zinc-500">{t.noNotifications}</p>
      ) : (
        <ul className="mt-5 space-y-2.5">
          {notes.map((n) => (
            <li key={n._id}>
              <Link
                href={n.link}
                onClick={() => void markRead({ notificationId: n._id })}
                className={`block rounded-2xl border p-4 shadow-xs transition hover:shadow-md ${
                  n.isRead
                    ? "border-rose-100/60 bg-white"
                    : "border-rose-200 bg-rose-50"
                }`}
              >
                <p className="font-semibold">{n.title}</p>
                <p className="mt-0.5 text-sm text-zinc-600">{n.body}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

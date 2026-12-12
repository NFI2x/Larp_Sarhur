"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { PageLoading } from "@/components/ui/PageLoading";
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
    <main className="flex-1 px-4 py-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">{t.notifications}</h1>
        <button
          type="button"
          className="text-sm text-[var(--rose)]"
          onClick={() => void markAll({})}
        >
          {t.markAllRead}
        </button>
      </div>
      {perm === "default" ? (
        <div className="mt-3 rounded-2xl bg-white p-3 text-sm">
          <p>{t.enableNotifs}</p>
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              className="rounded-full bg-[var(--rose)] px-3 py-1 text-white"
              onClick={async () => {
                const next = await requestBrowserNotifications();
                setPerm(next);
              }}
            >
              {t.enableNotifsYes}
            </button>
            <button
              type="button"
              className="rounded-full bg-zinc-100 px-3 py-1"
              onClick={() => setPerm("denied")}
            >
              {t.enableNotifsNo}
            </button>
          </div>
        </div>
      ) : null}
      {notes === undefined ? (
        <PageLoading />
      ) : notes.length === 0 ? (
        <p className="mt-8 text-zinc-500">{t.noNotifications}</p>
      ) : (
        <ul className="mt-4 space-y-2">
          {notes.map((n) => (
            <li key={n._id}>
              <Link
                href={n.link}
                onClick={() => void markRead({ notificationId: n._id })}
                className={`block rounded-2xl p-3 ${
                  n.isRead ? "bg-white" : "bg-rose-50"
                }`}
              >
                <p className="font-semibold">{n.title}</p>
                <p className="text-sm text-zinc-600">{n.body}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { useConvexAuth, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { showBrowserNotification } from "@/lib/browserNotifications";

export function ToastHost() {
  const { isAuthenticated } = useConvexAuth();
  const notes = useQuery(
    api.notifications.listMine,
    isAuthenticated ? {} : "skip",
  );
  const seen = useRef<Set<string>>(new Set());
  const primed = useRef(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!notes) return;
    if (!primed.current) {
      for (const n of notes) seen.current.add(n._id);
      primed.current = true;
      return;
    }
    for (const n of notes) {
      if (seen.current.has(n._id)) continue;
      seen.current.add(n._id);
      setToast(n.title);
      showBrowserNotification(n.title, n.body);
      const id = window.setTimeout(() => setToast(null), 3200);
      return () => window.clearTimeout(id);
    }
  }, [notes]);

  if (!toast) return null;
  return (
    <div
      role="status"
      className="fixed inset-x-4 top-4 z-50 mx-auto max-w-md rounded-2xl bg-[var(--ink)] px-4 py-3 text-sm text-white shadow-xl sm:inset-x-auto sm:right-6 sm:top-6 sm:mx-0 sm:w-full sm:max-w-sm"
    >
      {toast}
    </div>
  );
}

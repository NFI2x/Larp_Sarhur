"use client";

import Link from "next/link";
import { useConvexAuth, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useI18n } from "@/lib/i18n";

export function GuestBanner() {
  const { isAuthenticated } = useConvexAuth();
  const user = useQuery(api.users.currentUser, isAuthenticated ? {} : "skip");
  const { t } = useI18n();
  if (!user?.isGuest) return null;
  return (
    <Link
      href="/signup"
      className="mx-4 mt-3 block rounded-2xl bg-amber-50 px-3 py-2 text-center text-xs text-amber-900"
    >
      {t.guestBanner}
    </Link>
  );
}

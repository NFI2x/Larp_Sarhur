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
  const href = user.role === "tutor" ? "/signup?role=tutor" : "/signup";
  return (
    <div className="shrink-0 px-4 pt-3 sm:px-6 lg:px-8">
      <Link
        href={href}
        className="mx-auto block max-w-5xl rounded-2xl border border-amber-200/80 bg-amber-50 px-4 py-2 text-center text-xs font-medium text-amber-900 transition hover:bg-amber-100 sm:text-sm"
      >
        {t.guestBanner}
      </Link>
    </div>
  );
}

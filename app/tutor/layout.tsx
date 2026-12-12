"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useConvexAuth, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { AppShell } from "@/components/ui/AppShell";
import { useI18n } from "@/lib/i18n";

export default function TutorLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { t } = useI18n();
  const { isAuthenticated, isLoading } = useConvexAuth();
  const me = useQuery(api.users.currentUser, isAuthenticated ? {} : "skip");
  const isTutor = me?.role === "tutor";

  useEffect(() => {
    if (isLoading || !isAuthenticated || me === undefined) return;
    if (me === null || me.role === undefined) {
      router.replace("/role");
    } else if (me.role === "student") {
      router.replace("/student/discover");
    }
  }, [isAuthenticated, isLoading, me, router]);

  if (!isTutor) {
    return (
      <div className="grid min-h-dvh place-items-center text-zinc-500">
        {t.loading}
      </div>
    );
  }

  return <AppShell role="tutor">{children}</AppShell>;
}

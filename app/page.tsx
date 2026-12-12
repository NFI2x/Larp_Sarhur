"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useConvexAuth, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useI18n } from "@/lib/i18n";

export default function Home() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useConvexAuth();
  const user = useQuery(api.users.currentUser, isAuthenticated ? {} : "skip");
  const { t } = useI18n();

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) {
      router.replace("/welcome");
      return;
    }
    if (user === undefined) return;
    if (user?.role === "tutor") router.replace("/tutor");
    else if (user?.role === "student") router.replace("/student/discover");
    else router.replace("/role");
  }, [isAuthenticated, isLoading, router, user]);

  return (
    <div className="grid flex-1 place-items-center text-zinc-500">{t.loading}</div>
  );
}

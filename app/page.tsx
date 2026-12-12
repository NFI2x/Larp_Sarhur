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
  const tutorProfile = useQuery(
    api.tutors.mine,
    isAuthenticated && user?.role === "tutor" ? {} : "skip",
  );
  const { t } = useI18n();

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) {
      router.replace("/welcome");
      return;
    }
    if (user === undefined) return;
    if (user?.role === "tutor") {
      if (tutorProfile === undefined) return;
      router.replace(tutorProfile === null ? "/onboarding/tutor" : "/tutor");
    } else if (user?.role === "student") {
      router.replace(
        user.interestTags === undefined
          ? "/onboarding/interests"
          : "/student/discover",
      );
    } else router.replace("/role");
  }, [isAuthenticated, isLoading, router, tutorProfile, user]);

  return (
    <div className="grid flex-1 place-items-center text-zinc-500">{t.loading}</div>
  );
}

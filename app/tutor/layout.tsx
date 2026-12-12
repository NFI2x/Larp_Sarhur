"use client";

import { type ReactNode } from "react";
import { GuestBanner } from "@/components/ui/GuestBanner";
import { BottomNav } from "@/components/ui/BottomNav";

export default function TutorLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <GuestBanner />
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
      <BottomNav role="tutor" />
    </div>
  );
}

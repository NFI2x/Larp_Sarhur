"use client";

import { type ReactNode } from "react";
import { BottomNav } from "@/components/ui/BottomNav";
import { GuestBanner } from "@/components/ui/GuestBanner";

export default function StudentLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <GuestBanner />
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
      <BottomNav />
    </div>
  );
}

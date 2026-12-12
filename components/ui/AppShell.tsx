"use client";

import { type ReactNode } from "react";
import { BottomNav, SidebarNav, type NavRole } from "@/components/ui/BottomNav";
import { GuestBanner } from "@/components/ui/GuestBanner";

export function AppShell({
  children,
  role,
  showGuestBanner = true,
}: {
  children: ReactNode;
  role?: NavRole;
  showGuestBanner?: boolean;
}) {
  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden md:flex-row">
      <SidebarNav role={role} />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        {showGuestBanner ? <GuestBanner /> : null}
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
          {children}
        </div>
      </div>
      <BottomNav role={role} />
    </div>
  );
}

"use client";

import { type ReactNode } from "react";
import { ToastHost } from "@/components/notifications/ToastHost";

export function PhoneShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-dvh w-full flex-col overflow-x-hidden bg-[var(--cream)]">
      {children}
      <ToastHost />
    </div>
  );
}

"use client";

import { type ReactNode } from "react";
import { ToastHost } from "@/components/notifications/ToastHost";

export function PhoneShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh justify-center bg-[#120c14] p-0 sm:p-6">
      <div className="relative flex min-h-dvh w-full max-w-[430px] flex-col overflow-hidden bg-[var(--cream)] shadow-2xl sm:min-h-[760px] sm:rounded-[32px]">
        {children}
        <ToastHost />
      </div>
    </div>
  );
}

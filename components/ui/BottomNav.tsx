"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Calendar, Compass, Heart, Settings, User } from "lucide-react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useConvexAuth } from "convex/react";
import { useI18n } from "@/lib/i18n";

export function BottomNav({ role }: { role?: "student" | "tutor" }) {
  const path = usePathname();
  const { t } = useI18n();
  const { isAuthenticated } = useConvexAuth();
  const user = useQuery(api.users.currentUser, isAuthenticated ? {} : "skip");
  const unread =
    useQuery(api.notifications.unreadCount, isAuthenticated ? {} : "skip") ?? 0;
  const interested =
    useQuery(
      api.matches.listInterested,
      isAuthenticated && (role ?? user?.role) === "tutor" ? {} : "skip",
    ) ?? [];

  const resolved = role ?? user?.role ?? "student";
  const items =
    resolved === "tutor"
      ? [
          {
            href: "/tutor/discover",
            label: t.interested,
            icon: Heart,
            badge: interested.length,
          },
          { href: "/tutor/matches", label: t.matches, icon: Compass },
          { href: "/tutor", label: t.yourProfile, icon: User },
          { href: "/settings", label: t.settings, icon: Settings },
        ]
      : [
          { href: "/student/discover", label: t.discover, icon: Compass },
          { href: "/student/matches", label: t.matches, icon: Heart },
          { href: "/student/schedule", label: t.schedule, icon: Calendar },
          {
            href: "/student/notifications",
            label: t.notifications,
            icon: Bell,
            badge: unread,
          },
          { href: "/settings", label: t.settings, icon: Settings },
        ];

  return (
    <nav
      className={`grid border-t border-rose-100 bg-white/90 px-1 py-2 backdrop-blur ${
        resolved === "tutor" ? "grid-cols-4" : "grid-cols-5"
      }`}
    >
      {items.map((item) => {
        const active =
          item.href === "/tutor"
            ? path === "/tutor"
            : item.href === "/tutor/matches"
              ? path.startsWith("/tutor/matches") ||
                path.startsWith("/tutor/chat")
              : path.startsWith(item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`relative flex flex-col items-center gap-0.5 rounded-xl py-1 text-[11px] ${
              active ? "text-[var(--rose)]" : "text-zinc-500"
            }`}
          >
            <Icon size={20} aria-hidden />
            <span>{item.label}</span>
            {"badge" in item && item.badge ? (
              <span className="absolute right-3 top-0 min-w-4 rounded-full bg-[var(--rose)] px-1 text-[10px] text-white">
                {item.badge > 9 ? "9+" : item.badge}
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}

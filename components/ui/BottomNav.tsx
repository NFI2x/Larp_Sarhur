"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Calendar, Compass, Heart, Settings, User } from "lucide-react";
import { useConvexAuth, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useI18n } from "@/lib/i18n";

export type NavRole = "student" | "tutor";

export function useNavItems(role?: NavRole) {
  const { t } = useI18n();
  const { isAuthenticated } = useConvexAuth();
  const user = useQuery(api.users.currentUser, isAuthenticated ? {} : "skip");
  const resolved: NavRole | null =
    role ??
    (user?.role === "tutor" || user?.role === "student" ? user.role : null);
  const unread =
    useQuery(
      api.notifications.unreadCount,
      isAuthenticated && resolved === "student" ? {} : "skip",
    ) ?? 0;
  const interested =
    useQuery(
      api.matches.listInterested,
      isAuthenticated && resolved === "tutor" ? {} : "skip",
    ) ?? [];

  const items =
    resolved === null
      ? []
      : resolved === "tutor"
      ? [
          {
            href: "/tutor/discover",
            label: t.interested,
            icon: Heart,
            badge: interested.length,
          },
          { href: "/tutor/matches", label: t.matches, icon: Compass, badge: 0 },
          { href: "/tutor", label: t.yourProfile, icon: User, badge: 0 },
          { href: "/settings", label: t.settings, icon: Settings, badge: 0 },
        ]
      : [
          { href: "/student/discover", label: t.discover, icon: Compass, badge: 0 },
          { href: "/student/matches", label: t.matches, icon: Heart, badge: 0 },
          { href: "/student/schedule", label: t.schedule, icon: Calendar, badge: 0 },
          {
            href: "/student/notifications",
            label: t.notifications,
            icon: Bell,
            badge: unread,
          },
          { href: "/settings", label: t.settings, icon: Settings, badge: 0 },
        ];

  return { resolved, items };
}

function isNavActive(path: string, href: string) {
  if (href === "/tutor") return path === "/tutor";
  if (href === "/tutor/matches") {
    return path.startsWith("/tutor/matches") || path.startsWith("/tutor/chat");
  }
  if (href === "/student/matches") {
    return path.startsWith("/student/matches") || path.startsWith("/student/chat");
  }
  return path.startsWith(href);
}

export function SidebarNav({ role }: { role?: NavRole }) {
  const path = usePathname();
  const { t } = useI18n();
  const { resolved, items } = useNavItems(role);
  const homeHref = resolved === "tutor" ? "/tutor" : "/student/discover";
  if (resolved === null) return null;

  return (
    <aside className="hidden w-52 shrink-0 flex-col border-r border-rose-100 bg-white/95 px-3 py-6 backdrop-blur md:flex lg:w-64 lg:px-4">
      <Link href={homeHref} className="px-3">
        <p className="text-2xl font-black tracking-tight text-[var(--rose)]">
          {t.appName}
        </p>
        <p className="mt-0.5 text-xs text-zinc-500">{t.tagline}</p>
      </Link>
      <nav aria-label="Main navigation" className="mt-8 flex flex-1 flex-col gap-1">
        {items.map((item) => {
          const active = isNavActive(path, item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium transition ${
                active
                  ? "bg-rose-50 text-[var(--rose)]"
                  : "text-zinc-600 hover:bg-rose-50/50 hover:text-[var(--ink)]"
              }`}
            >
              <Icon size={20} aria-hidden className="shrink-0" />
              <span className="truncate">{item.label}</span>
              {item.badge > 0 ? (
                <span className="ml-auto inline-flex min-w-5 items-center justify-center rounded-full bg-[var(--rose)] px-1.5 py-0.5 text-[11px] font-semibold text-white">
                  {item.badge > 9 ? "9+" : item.badge}
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

export function BottomNav({ role }: { role?: NavRole }) {
  const path = usePathname();
  const { resolved, items } = useNavItems(role);
  if (resolved === null) return null;

  return (
    <nav
      aria-label="Mobile navigation"
      className={`grid shrink-0 border-t border-rose-100 bg-white/95 px-1 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur md:hidden ${
        resolved === "tutor" ? "grid-cols-4" : "grid-cols-5"
      }`}
    >
      {items.map((item) => {
        const active = isNavActive(path, item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex min-w-0 flex-col items-center gap-0.5 rounded-xl px-1 py-1 text-[11px] transition ${
              active ? "font-semibold text-[var(--rose)]" : "text-zinc-500"
            }`}
          >
            <span className="relative inline-flex">
              <Icon size={20} aria-hidden />
              {item.badge > 0 ? (
                <span className="absolute -right-2.5 -top-1.5 inline-flex min-w-4 items-center justify-center rounded-full bg-[var(--rose)] px-1 text-[10px] font-semibold leading-4 text-white">
                  {item.badge > 9 ? "9+" : item.badge}
                </span>
              ) : null}
            </span>
            <span className="max-w-full truncate">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

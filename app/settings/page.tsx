"use client";

import { useAuthActions } from "@convex-dev/auth/react";
import { useMutation, useQuery } from "convex/react";
import { useRouter } from "next/navigation";
import { api } from "@/convex/_generated/api";
import { BottomNav } from "@/components/ui/BottomNav";
import { useI18n } from "@/lib/i18n";

export default function SettingsPage() {
  const { t, locale, setLocale } = useI18n();
  const user = useQuery(api.users.currentUser);
  const setUserLocale = useMutation(api.users.setLocale);
  const reset = useMutation(api.demo.reset.run);
  const fastForward = useMutation(api.appointments.fastForwardReminder);
  const { signOut } = useAuthActions();
  const router = useRouter();

  return (
    <div className="flex min-h-dvh flex-col">
      <main className="flex-1 px-4 py-4">
        <h1 className="text-xl font-bold">{t.settings}</h1>
        <section className="mt-6 rounded-2xl bg-white p-4">
          <p className="text-sm text-zinc-500">{t.language}</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {(["th", "en"] as const).map((code) => (
              <button
                key={code}
                type="button"
                className={`rounded-full py-2 ${
                  locale === code
                    ? "bg-[var(--rose)] text-white"
                    : "bg-zinc-100"
                }`}
                onClick={() => {
                  setLocale(code);
                  if (user) void setUserLocale({ locale: code });
                }}
              >
                {code === "th" ? "ไทย" : "English"}
              </button>
            ))}
          </div>
        </section>
        <section className="mt-4 space-y-2 rounded-2xl bg-white p-4">
          <p className="text-sm text-zinc-500">{t.resetHint}</p>
          <button
            type="button"
            className="w-full rounded-full bg-zinc-900 py-3 text-white"
            onClick={() => void reset({})}
          >
            {t.resetDemo}
          </button>
          <p className="pt-2 text-sm text-zinc-500">{t.fastForwardHint}</p>
          <button
            type="button"
            className="w-full rounded-full bg-[var(--rose)] py-3 text-white"
            onClick={() => void fastForward({})}
          >
            {t.fastForward}
          </button>
        </section>
        <button
          type="button"
          className="mt-6 w-full text-sm text-zinc-500"
          onClick={async () => {
            await signOut();
            router.replace("/welcome");
          }}
        >
          {t.signOut}
        </button>
      </main>
      <BottomNav />
    </div>
  );
}

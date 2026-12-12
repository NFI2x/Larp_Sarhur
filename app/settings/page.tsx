"use client";

import { useAuthActions } from "@convex-dev/auth/react";
import { useMutation, useQuery } from "convex/react";
import { useRouter } from "next/navigation";
import { api } from "@/convex/_generated/api";
import { AppShell } from "@/components/ui/AppShell";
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
    <AppShell>
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-5 sm:px-6 sm:py-8 lg:px-8">
        <h1 className="text-2xl font-bold sm:text-3xl">{t.settings}</h1>
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          <section className="rounded-3xl border border-rose-100/80 bg-white p-5 shadow-xs">
            <p className="text-sm font-medium text-zinc-500">{t.language}</p>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              {(["th", "en"] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  className={`rounded-full py-2.5 text-sm font-semibold transition ${
                    locale === code
                      ? "bg-[var(--rose)] text-white shadow-xs"
                      : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200"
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
          <section className="space-y-3 rounded-3xl border border-rose-100/80 bg-white p-5 shadow-xs">
            <p className="text-sm text-zinc-500">{t.resetHint}</p>
            <button
              type="button"
              className="w-full rounded-full bg-zinc-900 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800"
              onClick={() => void reset({})}
            >
              {t.resetDemo}
            </button>
            <p className="pt-2 text-sm text-zinc-500">{t.fastForwardHint}</p>
            <button
              type="button"
              className="w-full rounded-full bg-[var(--rose)] py-3 text-sm font-semibold text-white transition hover:opacity-95"
              onClick={() => void fastForward({})}
            >
              {t.fastForward}
            </button>
          </section>
        </div>
        <div className="mt-8 flex justify-center md:justify-start">
          <button
            type="button"
            className="rounded-full px-6 py-2.5 text-sm font-medium text-zinc-500 transition hover:bg-white hover:text-zinc-900"
            onClick={async () => {
              await signOut();
              router.replace("/welcome");
            }}
          >
            {t.signOut}
          </button>
        </div>
      </main>
    </AppShell>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useI18n } from "@/lib/i18n";

export default function WelcomePage() {
  const { t, locale, setLocale } = useI18n();
  const router = useRouter();

  return (
    <main className="flex min-h-dvh flex-1 flex-col items-center justify-center p-0 sm:p-6 md:p-10">
      <div className="flex min-h-dvh w-full flex-col justify-between px-6 py-10 sm:min-h-[540px] sm:max-w-lg sm:rounded-[32px] sm:border sm:border-rose-100 sm:bg-white sm:p-10 sm:shadow-xl">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-[var(--rose)]">
            {t.appName}
          </p>
          <h1 className="mt-4 text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">
            {t.tagline}
          </h1>
        </div>
        <div className="mt-10 space-y-6">
          <fieldset>
            <legend className="mb-2 text-sm text-zinc-500">{t.language}</legend>
            <div className="grid grid-cols-2 gap-3">
              {(["th", "en"] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLocale(code)}
                  className={`rounded-2xl py-3 font-semibold transition ${
                    locale === code
                      ? "bg-[var(--rose)] text-white shadow-sm"
                      : "bg-white text-zinc-700 hover:bg-rose-50 sm:bg-[var(--cream)]"
                  }`}
                >
                  {code === "th" ? "ไทย" : "English"}
                </button>
              ))}
            </div>
          </fieldset>
          <button
            type="button"
            onClick={() => router.push("/role")}
            className="w-full rounded-full bg-[var(--ink)] py-4 font-semibold text-white transition hover:opacity-95"
          >
            {t.continue}
          </button>
        </div>
      </div>
    </main>
  );
}

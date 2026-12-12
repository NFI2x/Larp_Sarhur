"use client";

import { useRouter } from "next/navigation";
import { useI18n } from "@/lib/i18n";

export default function WelcomePage() {
  const { t, locale, setLocale } = useI18n();
  const router = useRouter();

  return (
    <main className="flex flex-1 flex-col justify-between px-6 py-10">
      <div>
        <p className="text-sm font-medium uppercase tracking-[0.3em] text-[var(--rose)]">
          {t.appName}
        </p>
        <h1 className="mt-4 text-4xl font-bold leading-tight">{t.tagline}</h1>
      </div>
      <div className="space-y-6">
        <fieldset>
          <legend className="mb-2 text-sm text-zinc-500">{t.language}</legend>
          <div className="grid grid-cols-2 gap-3">
            {(["th", "en"] as const).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLocale(code)}
                className={`rounded-2xl py-3 font-semibold ${
                  locale === code
                    ? "bg-[var(--rose)] text-white"
                    : "bg-white text-zinc-700"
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
          className="w-full rounded-full bg-[var(--ink)] py-4 font-semibold text-white"
        >
          {t.continue}
        </button>
      </div>
    </main>
  );
}

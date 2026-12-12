"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSignUpWithUsernamePassword } from "@convex-dev/auth/methods/username-password/react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useI18n } from "@/lib/i18n";

export default function TutorAuthPage() {
  const { t, locale } = useI18n();
  const router = useRouter();
  const { signUp, pending } = useSignUpWithUsernamePassword(api.auth);
  const complete = useMutation(api.users.completeOnboarding);
  const [error, setError] = useState<string | null>(null);

  async function asGuest() {
    setError(null);
    const username = `guest_${crypto.randomUUID().replaceAll("-", "").slice(0, 10)}`;
    const password = `${crypto.randomUUID()}Aa!`;
    const result = await signUp({ username, password });
    if (result.status !== "complete") {
      setError(t.errorGeneric);
      return;
    }
    await complete({
      role: "tutor",
      isGuest: true,
      locale,
      displayName: t.guestTutorName,
    });
    router.replace("/onboarding/tutor");
  }

  return (
    <main className="flex min-h-dvh flex-1 flex-col items-center justify-center p-0 sm:p-6 md:p-10">
      <div className="flex min-h-dvh w-full flex-col justify-between px-6 py-10 sm:min-h-[460px] sm:max-w-md sm:rounded-[32px] sm:border sm:border-rose-100 sm:bg-white sm:p-10 sm:shadow-xl">
        <div>
          <h1 className="text-3xl font-bold sm:text-4xl">{t.tutor}</h1>
          <p className="mt-2 text-sm text-zinc-500 sm:text-base">
            {t.tutorGuestHint}
          </p>
        </div>
        <div className="mt-10 space-y-3">
          {error ? <p className="text-sm text-red-600">{error}</p> : null}
          <button
            type="button"
            disabled={pending}
            onClick={() => void asGuest()}
            className="w-full rounded-full bg-[var(--rose)] py-4 font-semibold text-white transition hover:opacity-95 disabled:opacity-60"
          >
            {t.continueGuest}
          </button>
          <Link
            href="/signup?role=tutor"
            className="block w-full rounded-full bg-white py-4 text-center font-semibold transition hover:bg-rose-50 sm:bg-[var(--cream)]"
          >
            {t.signUp}
          </Link>
          <Link
            href="/signin?role=tutor"
            className="block w-full py-2 text-center text-sm text-zinc-500 transition hover:text-[var(--ink)]"
          >
            {t.signIn}
          </Link>
        </div>
      </div>
    </main>
  );
}

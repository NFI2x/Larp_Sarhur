"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSignUpWithUsernamePassword } from "@convex-dev/auth/methods/username-password/react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useI18n } from "@/lib/i18n";
import { authErrorMessage } from "@/lib/authErrors";
import { PageLoading } from "@/components/ui/PageLoading";

export default function StudentAuthPage() {
  const { t, locale } = useI18n();
  const router = useRouter();
  const { signUp, pending } = useSignUpWithUsernamePassword(api.auth);
  const complete = useMutation(api.users.completeOnboarding);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function asGuest() {
    setError(null);
    setBusy(true);
    const username = `guest_${crypto.randomUUID().replaceAll("-", "").slice(0, 10)}`;
    const password = `${crypto.randomUUID()}Aa!`;
    const result = await signUp({ username, password });
    if (result.status !== "complete") {
      setError(authErrorMessage(t, result.userError.error));
      setBusy(false);
      return;
    }
    try {
      await complete({
        role: "student",
        isGuest: true,
        locale,
        displayName: t.guestName,
      });
    } catch {
      setError(t.errorGeneric);
      setBusy(false);
      return;
    }
    router.replace("/onboarding/interests");
  }

  if (busy || pending) return <PageLoading />;

  return (
    <main className="flex flex-1 flex-col justify-between px-6 py-10">
      <div>
        <h1 className="text-3xl font-bold">{t.student}</h1>
        <p className="mt-2 text-sm text-zinc-500">{t.guestHint}</p>
      </div>
      <div className="space-y-3">
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        <button
          type="button"
          disabled={pending}
          onClick={() => void asGuest()}
          className="w-full rounded-full bg-[var(--rose)] py-4 font-semibold text-white disabled:opacity-60"
        >
          {t.continueGuest}
        </button>
        <Link
          href="/signup"
          className="block w-full rounded-full bg-white py-4 text-center font-semibold"
        >
          {t.signUp}
        </Link>
        <Link
          href="/signin"
          className="block w-full py-2 text-center text-sm text-zinc-500"
        >
          {t.signIn}
        </Link>
      </div>
    </main>
  );
}

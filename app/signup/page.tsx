"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSignUpWithUsernamePassword } from "@convex-dev/auth/methods/username-password/react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useI18n } from "@/lib/i18n";

function SignUpForm() {
  const { t, locale } = useI18n();
  const router = useRouter();
  const searchParams = useSearchParams();
  const role: "student" | "tutor" =
    searchParams.get("role") === "tutor" ? "tutor" : "student";
  const { signUp, pending } = useSignUpWithUsernamePassword(api.auth);
  const complete = useMutation(api.users.completeOnboarding);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const result = await signUp({ username, password });
    if (result.status !== "complete") {
      switch (result.userError.error) {
        case "PASSWORD_TOO_SHORT":
          setError(t.passwordRule);
          break;
        case "PASSWORD_TOO_LONG":
          setError(t.passwordTooLong);
          break;
        case "PASSWORD_HAS_SURROUNDING_WHITESPACE":
          setError(t.passwordWhitespace);
          break;
        case "PASSWORD_TOO_COMMON":
          setError(t.passwordTooCommon);
          break;
        case "USERNAME_TAKEN":
          setError(t.usernameTaken);
          break;
        case "USERNAME_TOO_LONG":
          setError(t.usernameTooLong);
          break;
        case "USERNAME_HAS_SURROUNDING_WHITESPACE":
        case "USERNAME_HAS_INVALID_CHARACTERS":
          setError(t.usernameInvalid);
          break;
        default:
          setError(t.errorGeneric);
      }
      return;
    }
    try {
      await complete({
        role,
        isGuest: false,
        locale,
        displayName: displayName || username,
      });
    } catch {
      setError(t.errorGeneric);
      return;
    }
    router.replace(
      role === "tutor" ? "/onboarding/tutor" : "/onboarding/interests",
    );
  }

  return (
    <main className="flex min-h-dvh flex-1 flex-col items-center justify-center p-0 sm:p-6 md:p-10">
      <div className="flex min-h-dvh w-full flex-col px-6 py-10 sm:min-h-0 sm:max-w-md sm:rounded-[32px] sm:border sm:border-rose-100 sm:bg-white sm:p-10 sm:shadow-xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--rose)]">
          {role === "tutor" ? t.tutor : t.student}
        </p>
        <h1 className="mt-1 text-3xl font-bold">{t.signUp}</h1>
        <form className="mt-8 space-y-4" onSubmit={(e) => void onSubmit(e)}>
          <label className="block text-sm font-medium">
            {t.displayName}
            <input
              className="mt-1.5 w-full rounded-2xl bg-white px-4 py-3 sm:bg-[var(--cream)]"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
            />
          </label>
          <label className="block text-sm font-medium">
            {t.username}
            <input
              id="username"
              autoComplete="username"
              className="mt-1.5 w-full rounded-2xl bg-white px-4 py-3 sm:bg-[var(--cream)]"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </label>
          <label className="block text-sm font-medium">
            {t.password}
            <input
              id="password"
              type="password"
              autoComplete="new-password"
              className="mt-1.5 w-full rounded-2xl bg-white px-4 py-3 sm:bg-[var(--cream)]"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={10}
            />
          </label>
          {error ? <p className="text-sm text-red-600">{error}</p> : null}
          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-full bg-[var(--rose)] py-4 font-semibold text-white transition hover:opacity-95 disabled:opacity-60"
          >
            {t.signUp}
          </button>
        </form>
        <button
          type="button"
          disabled
          title={t.oauthPlaceholder}
          className="mt-4 w-full rounded-full border border-zinc-200 py-3 text-sm text-zinc-400"
        >
          {t.oauthGoogle} · {t.comingSoon}
        </button>
      </div>
    </main>
  );
}

export default function SignUpPage() {
  return (
    <Suspense>
      <SignUpForm />
    </Suspense>
  );
}

"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuthActions } from "@convex-dev/auth/react";
import { useSignInWithUsernamePassword } from "@convex-dev/auth/methods/username-password/react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useI18n } from "@/lib/i18n";

function SignInForm() {
  const { t, locale } = useI18n();
  const router = useRouter();
  const searchParams = useSearchParams();
  const intent = searchParams.get("role") === "tutor" ? "tutor" : "student";
  const { signIn, pending } = useSignInWithUsernamePassword(api.auth);
  const { signOut } = useAuthActions();
  const complete = useMutation(api.users.completeOnboarding);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const me = useQuery(api.users.currentUser, checking ? {} : "skip");
  const routed = useRef(false);

  useEffect(() => {
    if (!checking || me === undefined || me === null || routed.current) return;
    if (intent === "tutor" && me.role === "student") {
      routed.current = true;
      setChecking(false);
      setError(t.accountIsStudent);
      void signOut();
      return;
    }
    routed.current = true;
    if (intent === "tutor" && me.role !== "tutor") {
      void complete({
        role: "tutor",
        isGuest: false,
        locale,
        displayName: me.displayName || username,
      }).then(() => router.replace("/onboarding/tutor"));
      return;
    }
    router.replace("/");
  }, [checking, complete, intent, locale, me, router, signOut, t.accountIsStudent, username]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    routed.current = false;
    const result = await signIn({ username, password });
    if (result.status !== "complete") {
      setError(t.errorGeneric);
      return;
    }
    setChecking(true);
  }

  return (
    <main className="flex min-h-dvh flex-1 flex-col items-center justify-center p-0 sm:p-6 md:p-10">
      <div className="flex min-h-dvh w-full flex-col px-6 py-10 sm:min-h-0 sm:max-w-md sm:rounded-[32px] sm:border sm:border-rose-100 sm:bg-white sm:p-10 sm:shadow-xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--rose)]">
          {intent === "tutor" ? t.tutor : t.student}
        </p>
        <h1 className="mt-1 text-3xl font-bold">{t.signIn}</h1>
        <form className="mt-8 space-y-4" onSubmit={(e) => void onSubmit(e)}>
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
              autoComplete="current-password"
              className="mt-1.5 w-full rounded-2xl bg-white px-4 py-3 sm:bg-[var(--cream)]"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>
          {error ? <p className="text-sm text-red-600">{error}</p> : null}
          <button
            type="submit"
            disabled={pending || checking}
            className="w-full rounded-full bg-[var(--ink)] py-4 font-semibold text-white transition hover:opacity-95 disabled:opacity-60"
          >
            {t.signIn}
          </button>
        </form>
      </div>
    </main>
  );
}

export default function SignInPage() {
  return (
    <Suspense>
      <SignInForm />
    </Suspense>
  );
}

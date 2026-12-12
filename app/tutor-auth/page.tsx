"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  useSignInWithUsernamePassword,
  useSignUpWithUsernamePassword,
} from "@convex-dev/auth/methods/username-password/react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useI18n } from "@/lib/i18n";
import { authErrorMessage } from "@/lib/authErrors";
import { PageLoading } from "@/components/ui/PageLoading";

export default function TutorAuthPage() {
  const { t, locale } = useI18n();
  const router = useRouter();
  const { signUp, pending: signingUp } = useSignUpWithUsernamePassword(
    api.auth,
  );
  const { signIn, pending: signingIn } = useSignInWithUsernamePassword(
    api.auth,
  );
  const complete = useMutation(api.users.completeOnboarding);
  const claimRole = useMutation(api.users.claimRole);
  const [mode, setMode] = useState<"in" | "up">("in");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const pending = signingUp || signingIn;

  async function asGuest() {
    setError(null);
    setBusy(true);
    const guestUser = `guest_${crypto.randomUUID().replaceAll("-", "").slice(0, 10)}`;
    const guestPass = `${crypto.randomUUID()}Aa!`;
    const result = await signUp({ username: guestUser, password: guestPass });
    if (result.status !== "complete") {
      setError(authErrorMessage(t, result.userError.error));
      setBusy(false);
      return;
    }
    try {
      await complete({
        role: "tutor",
        isGuest: true,
        locale,
        displayName: t.guestTutorName,
      });
    } catch {
      setError(t.errorGeneric);
      setBusy(false);
      return;
    }
    router.replace("/onboarding/tutor");
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    if (mode === "up") {
      const result = await signUp({ username, password });
      if (result.status !== "complete") {
        setError(authErrorMessage(t, result.userError.error));
        setBusy(false);
        return;
      }
      try {
        await complete({
          role: "tutor",
          isGuest: false,
          locale,
          displayName: displayName || username,
        });
      } catch {
        setError(t.errorGeneric);
        setBusy(false);
        return;
      }
      router.replace("/onboarding/tutor");
      return;
    }
    const result = await signIn({ username, password });
    if (result.status !== "complete") {
      setError(authErrorMessage(t, result.userError.error));
      setBusy(false);
      return;
    }
    try {
      await claimRole({ role: "tutor" });
    } catch {
      // Session is already established; home routes by the existing role.
    }
    router.replace("/");
  }

  if (busy || pending) return <PageLoading />;

  return (
    <main className="flex flex-1 flex-col justify-between px-6 py-10">
      <div>
        <h1 className="text-3xl font-bold">{t.tutor}</h1>
        <p className="mt-2 text-sm text-zinc-500">{t.tutorGuestHint}</p>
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
        <div className="flex rounded-full bg-white p-1 text-sm font-semibold">
          <button
            type="button"
            className={`flex-1 rounded-full py-2 ${
              mode === "in" ? "bg-[var(--ink)] text-white" : "text-zinc-500"
            }`}
            onClick={() => setMode("in")}
          >
            {t.signIn}
          </button>
          <button
            type="button"
            className={`flex-1 rounded-full py-2 ${
              mode === "up" ? "bg-[var(--ink)] text-white" : "text-zinc-500"
            }`}
            onClick={() => setMode("up")}
          >
            {t.signUp}
          </button>
        </div>
        <form className="space-y-3" onSubmit={(e) => void onSubmit(e)}>
          {mode === "up" ? (
            <label className="block text-sm">
              {t.displayName}
              <input
                className="mt-1 w-full rounded-2xl bg-white px-4 py-3"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
              />
            </label>
          ) : null}
          <label className="block text-sm">
            {t.username}
            <input
              id="username"
              autoComplete="username"
              className="mt-1 w-full rounded-2xl bg-white px-4 py-3"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </label>
          <label className="block text-sm">
            {t.password}
            <input
              id="password"
              type="password"
              autoComplete={mode === "up" ? "new-password" : "current-password"}
              className="mt-1 w-full rounded-2xl bg-white px-4 py-3"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={mode === "up" ? 10 : undefined}
            />
          </label>
          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-full bg-[var(--ink)] py-4 font-semibold text-white disabled:opacity-60"
          >
            {mode === "up" ? t.signUp : t.signIn}
          </button>
        </form>
      </div>
    </main>
  );
}

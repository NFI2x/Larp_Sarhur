"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSignUpWithUsernamePassword } from "@convex-dev/auth/methods/username-password/react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useI18n } from "@/lib/i18n";
import { authErrorMessage } from "@/lib/authErrors";
import { PageLoading } from "@/components/ui/PageLoading";

export default function SignUpPage() {
  const { t, locale } = useI18n();
  const router = useRouter();
  const { signUp, pending } = useSignUpWithUsernamePassword(api.auth);
  const complete = useMutation(api.users.completeOnboarding);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const result = await signUp({ username, password });
    if (result.status !== "complete") {
      setError(authErrorMessage(t, result.userError.error));
      setBusy(false);
      return;
    }
    try {
      await complete({
        role: "student",
        isGuest: false,
        locale,
        displayName: displayName || username,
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
    <main className="flex flex-1 flex-col px-6 py-10">
      <h1 className="text-3xl font-bold">{t.signUp}</h1>
      <form className="mt-8 space-y-4" onSubmit={(e) => void onSubmit(e)}>
        <label className="block text-sm">
          {t.displayName}
          <input
            className="mt-1 w-full rounded-2xl bg-white px-4 py-3"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
          />
        </label>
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
            autoComplete="new-password"
            className="mt-1 w-full rounded-2xl bg-white px-4 py-3"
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
          className="w-full rounded-full bg-[var(--rose)] py-4 font-semibold text-white"
        >
          {t.signUp}
        </button>
      </form>
      <button
        type="button"
        disabled
        title={t.oauthPlaceholder}
        className="mt-4 w-full rounded-full border border-zinc-200 py-3 text-zinc-400"
      >
        {t.oauthGoogle} · {t.comingSoon}
      </button>
    </main>
  );
}

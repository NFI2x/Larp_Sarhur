"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSignInWithUsernamePassword } from "@convex-dev/auth/methods/username-password/react";
import { api } from "@/convex/_generated/api";
import { useI18n } from "@/lib/i18n";
import { authErrorMessage } from "@/lib/authErrors";
import { PageLoading } from "@/components/ui/PageLoading";

export default function SignInPage() {
  const { t } = useI18n();
  const router = useRouter();
  const { signIn, pending } = useSignInWithUsernamePassword(api.auth);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const result = await signIn({ username, password });
    if (result.status !== "complete") {
      setError(authErrorMessage(t, result.userError.error));
      setBusy(false);
      return;
    }
    router.replace("/");
  }

  if (busy || pending) return <PageLoading />;

  return (
    <main className="flex flex-1 flex-col px-6 py-10">
      <h1 className="text-3xl font-bold">{t.signIn}</h1>
      <form className="mt-8 space-y-4" onSubmit={(e) => void onSubmit(e)}>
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
            autoComplete="current-password"
            className="mt-1 w-full rounded-2xl bg-white px-4 py-3"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-full bg-[var(--ink)] py-4 font-semibold text-white"
        >
          {t.signIn}
        </button>
      </form>
    </main>
  );
}

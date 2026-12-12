"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { TagPicker } from "@/components/onboarding/TagPicker";
import { SUBJECT_TAGS } from "@/lib/tags";
import { useI18n } from "@/lib/i18n";

export default function TutorOnboardingPage() {
  const { t } = useI18n();
  const router = useRouter();
  const mine = useQuery(api.tutors.mine);
  const upsert = useMutation(api.tutors.upsertMine);
  const user = useQuery(api.users.currentUser);
  const [displayName, setDisplayName] = useState("");
  const [subjects, setSubjects] = useState<string[]>([]);
  const [price, setPrice] = useState("450");
  const [mode, setMode] = useState<"online" | "onsite" | "both">("online");
  const [acceptsGys, setAcceptsGys] = useState(false);
  const [bio, setBio] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (hydrated) return;
    if (mine) {
      setDisplayName(mine.displayName);
      setSubjects(mine.subjects);
      setPrice(String(mine.pricePerHour));
      setMode(mine.teachingMode);
      setAcceptsGys(mine.acceptsGys);
      setBio(mine.bio);
      setHydrated(true);
    } else if (mine === null && user) {
      setDisplayName(user.displayName);
      setHydrated(true);
    }
  }, [hydrated, mine, user]);

  function toggle(tag: string) {
    setSubjects((cur) =>
      cur.includes(tag) ? cur.filter((x) => x !== tag) : [...cur, tag],
    );
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (subjects.length === 0) {
      setError(t.pickAtLeastOne);
      return;
    }
    setPending(true);
    setError(null);
    try {
      await upsert({
        displayName,
        subjects,
        pricePerHour: Number(price),
        bio,
        teachingMode: mode,
        acceptsGys,
      });
      router.replace("/tutor");
    } catch {
      setError(t.errorGeneric);
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="flex min-h-dvh flex-1 flex-col items-center justify-center p-0 sm:p-6 md:p-10">
      <div className="flex min-h-dvh w-full flex-col px-6 py-10 sm:min-h-0 sm:max-w-2xl sm:rounded-[32px] sm:border sm:border-rose-100 sm:bg-white sm:p-10 sm:shadow-xl">
        <h1 className="text-3xl font-bold sm:text-4xl">{t.tutorSetup}</h1>
        <p className="mt-2 text-sm text-zinc-500 sm:text-base">
          {t.tutorSetupHint}
        </p>
        <form className="mt-8 space-y-5" onSubmit={(e) => void onSubmit(e)}>
          <label className="block text-sm font-medium">
            {t.displayName}
            <input
              className="mt-1.5 w-full rounded-2xl bg-white px-4 py-3 sm:bg-[var(--cream)]"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              required
            />
          </label>
          <div>
            <p className="mb-2 text-sm font-medium">{t.pickSubjects}</p>
            <TagPicker
              tags={SUBJECT_TAGS}
              selected={subjects}
              onToggle={toggle}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium">
              {t.yourRate}
              <input
                type="number"
                min={50}
                max={5000}
                step={50}
                className="mt-1.5 w-full rounded-2xl bg-white px-4 py-3 sm:bg-[var(--cream)]"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
              />
            </label>
            <label className="block text-sm font-medium">
              {t.anyMode}
              <select
                className="mt-1.5 w-full rounded-2xl bg-white px-4 py-3 sm:bg-[var(--cream)]"
                value={mode}
                onChange={(e) =>
                  setMode(e.target.value as "online" | "onsite" | "both")
                }
              >
                <option value="online">{t.online}</option>
                <option value="onsite">{t.onsite}</option>
                <option value="both">{t.both}</option>
              </select>
            </label>
          </div>
          <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-rose-100/80 bg-white p-4 text-sm sm:bg-[var(--cream)]">
            <input
              type="checkbox"
              className="mt-1 accent-[var(--rose)]"
              checked={acceptsGys}
              onChange={(e) => setAcceptsGys(e.target.checked)}
            />
            <span>
              <span className="font-medium">{t.acceptsGys}</span>
              <span className="mt-1 block text-zinc-500">
                {t.acceptsGysHint}
              </span>
            </span>
          </label>
          <label className="block text-sm font-medium">
            {t.bio}
            <textarea
              className="mt-1.5 w-full rounded-2xl bg-white px-4 py-3 sm:bg-[var(--cream)]"
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />
          </label>
          {error ? <p className="text-sm text-red-600">{error}</p> : null}
          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-full bg-[var(--rose)] py-4 font-semibold text-white transition hover:opacity-95 disabled:opacity-60"
          >
            {t.saveProfile}
          </button>
        </form>
      </div>
    </main>
  );
}

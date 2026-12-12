"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { TagPicker } from "@/components/onboarding/TagPicker";
import { GYS_TAG, STUDENT_TAGS } from "@/lib/tags";
import { useI18n } from "@/lib/i18n";

export default function StudentInterestsPage() {
  const { t } = useI18n();
  const router = useRouter();
  const me = useQuery(api.users.currentUser);
  const setTags = useMutation(api.users.setInterestTags);
  const [selected, setSelected] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (hydrated || me === undefined) return;
    if (me?.interestTags) setSelected(me.interestTags);
    setHydrated(true);
  }, [hydrated, me]);

  function toggle(tag: string) {
    setSelected((cur) =>
      cur.includes(tag) ? cur.filter((x) => x !== tag) : [...cur, tag],
    );
  }

  async function save(tags: string[]) {
    setPending(true);
    setError(null);
    try {
      await setTags({ tags });
      router.replace("/student/discover");
    } catch {
      setError(t.errorGeneric);
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="flex min-h-dvh flex-1 flex-col items-center justify-center p-0 sm:p-6 md:p-10">
      <div className="flex min-h-dvh w-full flex-col px-6 py-10 sm:min-h-0 sm:max-w-xl sm:rounded-[32px] sm:border sm:border-rose-100 sm:bg-white sm:p-10 sm:shadow-xl">
        <h1 className="text-3xl font-bold sm:text-4xl">{t.pickInterests}</h1>
        <p className="mt-2 text-sm text-zinc-500 sm:text-base">
          {t.pickInterestsHint}
        </p>
        <div className="mt-8">
          <TagPicker
            tags={STUDENT_TAGS.filter((tag) => tag !== GYS_TAG)}
            selected={selected}
            onToggle={toggle}
          />
          <p className="mt-6 mb-2 text-sm font-medium">{t.acceptsGys}</p>
          <TagPicker
            tags={[GYS_TAG]}
            selected={selected}
            onToggle={toggle}
          />
        </div>
        {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}
        <div className="mt-auto space-y-3 pt-8 sm:mt-8">
          <button
            type="button"
            disabled={pending || selected.length === 0}
            onClick={() => void save(selected)}
            className="w-full rounded-full bg-[var(--rose)] py-4 font-semibold text-white transition hover:opacity-95 disabled:opacity-60"
          >
            {t.continue}
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => void save([])}
            className="w-full py-2 text-sm text-zinc-500 transition hover:text-[var(--ink)]"
          >
            {t.skip}
          </button>
        </div>
      </div>
    </main>
  );
}

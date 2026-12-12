"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { TagPicker } from "@/components/onboarding/TagPicker";
import { GYS_TAG, STUDENT_TAGS } from "@/lib/tags";
import { useI18n } from "@/lib/i18n";

export default function StudentInterestsPage() {
  const { t } = useI18n();
  const router = useRouter();
  const setTags = useMutation(api.users.setInterestTags);
  const [selected, setSelected] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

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
    <main className="flex flex-1 flex-col px-6 py-10">
      <h1 className="text-3xl font-bold">{t.pickInterests}</h1>
      <p className="mt-2 text-sm text-zinc-500">{t.pickInterestsHint}</p>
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
      <div className="mt-auto space-y-3 pt-8">
        <button
          type="button"
          disabled={pending || selected.length === 0}
          onClick={() => void save(selected)}
          className="w-full rounded-full bg-[var(--rose)] py-4 font-semibold text-white disabled:opacity-60"
        >
          {t.continue}
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={() => void save([])}
          className="w-full py-2 text-sm text-zinc-500"
        >
          {t.skip}
        </button>
      </div>
    </main>
  );
}

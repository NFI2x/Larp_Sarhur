"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n";

export default function TutorSchedulePlaceholder() {
  const { t } = useI18n();
  return (
    <main className="px-6 py-10">
      <h1 className="text-2xl font-bold">{t.schedule}</h1>
      <p className="mt-2 text-zinc-500">{t.tutorComingSoon}</p>
      <Link href="/tutor" className="mt-6 inline-block text-[var(--rose)]">
        {t.back}
      </Link>
    </main>
  );
}

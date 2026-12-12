"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n";

export default function TutorSchedulePlaceholder() {
  const { t } = useI18n();
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-5 sm:px-6 sm:py-8 lg:px-8">
      <h1 className="text-2xl font-bold sm:text-3xl">{t.schedule}</h1>
      <p className="mt-4 text-zinc-500">{t.noAppointments}</p>
      <Link
        href="/tutor"
        className="mt-6 inline-block font-medium text-[var(--rose)] hover:underline"
      >
        {t.back}
      </Link>
    </main>
  );
}

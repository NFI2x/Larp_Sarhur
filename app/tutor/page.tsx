"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n";

export default function TutorHomePage() {
  const { t } = useI18n();
  return (
    <main className="flex flex-1 flex-col px-6 py-10">
      <h1 className="text-3xl font-bold">{t.tutorComingSoon}</h1>
      <p className="mt-3 text-zinc-600">{t.tutorComingSoonBody}</p>
      <div className="mt-8 grid gap-3">
        <Link className="rounded-2xl bg-white p-4" href="/tutor/discover">
          {t.discover}
        </Link>
        <Link className="rounded-2xl bg-white p-4" href="/tutor/matches">
          {t.matches}
        </Link>
        <Link className="rounded-2xl bg-white p-4" href="/tutor/schedule">
          {t.schedule}
        </Link>
      </div>
      <Link
        href="/student-auth"
        className="mt-8 rounded-full bg-[var(--rose)] py-3 text-center font-semibold text-white"
      >
        {t.goStudent}
      </Link>
    </main>
  );
}

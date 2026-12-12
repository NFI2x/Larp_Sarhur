"use client";

import { useRouter } from "next/navigation";
import { GraduationCap, School } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export default function RolePage() {
  const { t } = useI18n();
  const router = useRouter();

  return (
    <main className="flex flex-1 flex-col px-6 py-10">
      <h1 className="text-3xl font-bold">{t.whoAreYou}</h1>
      <div className="mt-8 grid gap-4">
        <button
          type="button"
          onClick={() => router.push("/student-auth")}
          className="rounded-3xl bg-white p-5 text-left shadow-sm"
        >
          <GraduationCap className="text-[var(--rose)]" />
          <p className="mt-3 text-xl font-semibold">{t.student}</p>
          <p className="mt-1 text-sm text-zinc-500">{t.studentBlurb}</p>
        </button>
        <button
          type="button"
          onClick={() => router.push("/tutor-auth")}
          className="rounded-3xl bg-white p-5 text-left shadow-sm"
        >
          <School className="text-zinc-500" />
          <p className="mt-3 text-xl font-semibold">{t.tutor}</p>
          <p className="mt-1 text-sm text-zinc-500">{t.tutorBlurb}</p>
        </button>
      </div>
    </main>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { GraduationCap, School } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export default function RolePage() {
  const { t } = useI18n();
  const router = useRouter();

  return (
    <main className="flex min-h-dvh flex-1 flex-col items-center justify-center px-5 py-10 sm:p-8">
      <div className="w-full max-w-2xl">
        <h1 className="text-3xl font-bold sm:text-center sm:text-4xl">
          {t.whoAreYou}
        </h1>
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
          <button
            type="button"
            onClick={() => router.push("/student-auth")}
            className="rounded-3xl border border-rose-100/80 bg-white p-6 text-left shadow-sm transition hover:border-rose-200 hover:shadow-md sm:p-8"
          >
            <GraduationCap size={28} className="text-[var(--rose)]" />
            <p className="mt-4 text-xl font-semibold">{t.student}</p>
            <p className="mt-1.5 text-sm text-zinc-500">{t.studentBlurb}</p>
          </button>
          <button
            type="button"
            onClick={() => router.push("/tutor-auth")}
            className="rounded-3xl border border-rose-100/80 bg-white p-6 text-left shadow-sm transition hover:border-rose-200 hover:shadow-md sm:p-8"
          >
            <School size={28} className="text-[var(--rose)]" />
            <p className="mt-4 text-xl font-semibold">{t.tutor}</p>
            <p className="mt-1.5 text-sm text-zinc-500">{t.tutorBlurb}</p>
          </button>
        </div>
      </div>
    </main>
  );
}

"use client";

import { useCallback, useEffect, useState } from "react";
import { motion, useMotionValue, useTransform, type PanInfo } from "framer-motion";
import { Heart, X } from "lucide-react";
import { TutorCard, type TutorCardData } from "./TutorCard";
import { useI18n } from "@/lib/i18n";

export function SwipeDeck({
  tutors,
  onSwipe,
}: {
  tutors: TutorCardData[];
  onSwipe: (tutorId: string, direction: "left" | "right") => Promise<void>;
}) {
  const { t } = useI18n();
  const [busy, setBusy] = useState(false);
  const top = tutors[0];
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-12, 12]);
  const likeOp = useTransform(x, [40, 140], [0, 1]);
  const skipOp = useTransform(x, [-140, -40], [1, 0]);

  const commit = useCallback(
    async (direction: "left" | "right") => {
      if (busy || !top) return;
      setBusy(true);
      try {
        await onSwipe(top.tutorId, direction);
      } finally {
        setBusy(false);
        x.set(0);
      }
    },
    [busy, onSwipe, top, x],
  );

  useEffect(() => {
    if (!top) return;
    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        void commit("left");
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        void commit("right");
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [commit, top]);

  if (!top) {
    return (
      <div className="flex flex-1 items-center justify-center px-6 py-12 text-center text-zinc-500">
        {t.noTutors}
      </div>
    );
  }

  async function onDragEnd(_: unknown, info: PanInfo) {
    if (info.offset.x > 110) await commit("right");
    else if (info.offset.x < -110) await commit("left");
  }

  return (
    <div className="mx-auto flex w-full max-w-[440px] flex-1 flex-col justify-center pb-4 pt-2 sm:pb-6 sm:pt-4">
      <div className="relative h-[min(56dvh,540px)] min-h-[340px] w-full flex-1 sm:h-[min(64dvh,580px)] sm:max-h-[580px]">
        {tutors[1] ? (
          <div className="pointer-events-none absolute inset-2 scale-[0.97] opacity-70">
            <TutorCard tutor={tutors[1]} />
          </div>
        ) : null}
        <motion.div
          className="absolute inset-0 cursor-grab touch-none active:cursor-grabbing"
          style={{ x, rotate }}
          drag={busy ? false : "x"}
          dragConstraints={{ left: 0, right: 0 }}
          onDragEnd={onDragEnd}
        >
          <TutorCard tutor={top} />
          <motion.div
            style={{ opacity: likeOp }}
            className="pointer-events-none absolute left-5 top-6 rounded-lg border-4 border-emerald-400 px-3 py-1 text-base font-black uppercase text-emerald-400 sm:left-6 sm:top-8 sm:text-lg"
          >
            {t.like}
          </motion.div>
          <motion.div
            style={{ opacity: skipOp }}
            className="pointer-events-none absolute right-5 top-6 rounded-lg border-4 border-zinc-400 px-3 py-1 text-base font-black uppercase text-zinc-400 sm:right-6 sm:top-8 sm:text-lg"
          >
            {t.skip}
          </motion.div>
        </motion.div>
      </div>
      <div className="mt-4 flex shrink-0 justify-center gap-6 sm:mt-5 sm:gap-10">
        <button
          type="button"
          aria-label={t.skip}
          disabled={busy}
          onClick={() => void commit("left")}
          className="grid h-14 w-14 place-items-center rounded-full border border-zinc-100 bg-white text-zinc-500 shadow-md transition hover:scale-105 hover:text-zinc-700 active:scale-95 disabled:opacity-60 sm:h-16 sm:w-16"
        >
          <X />
        </button>
        <button
          type="button"
          aria-label={t.like}
          disabled={busy}
          onClick={() => void commit("right")}
          className="grid h-14 w-14 place-items-center rounded-full bg-[var(--rose)] text-white shadow-md transition hover:scale-105 hover:opacity-95 active:scale-95 disabled:opacity-60 sm:h-16 sm:w-16"
        >
          <Heart />
        </button>
      </div>
    </div>
  );
}

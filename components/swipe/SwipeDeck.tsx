"use client";

import { useState } from "react";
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

  if (!top) {
    return (
      <div className="flex flex-1 items-center justify-center px-8 text-center text-zinc-500">
        {t.noTutors}
      </div>
    );
  }

  async function commit(direction: "left" | "right") {
    if (busy) return;
    setBusy(true);
    try {
      await onSwipe(top.tutorId, direction);
    } finally {
      setBusy(false);
      x.set(0);
    }
  }

  async function onDragEnd(_: unknown, info: PanInfo) {
    if (info.offset.x > 110) await commit("right");
    else if (info.offset.x < -110) await commit("left");
  }

  return (
    <div className="relative flex flex-1 flex-col px-4 pb-4">
      <div className="relative flex-1">
        {tutors[1] ? (
          <div className="absolute inset-2 scale-[0.97] opacity-70">
            <TutorCard tutor={tutors[1]} />
          </div>
        ) : null}
        <motion.div
          className="absolute inset-0 touch-none"
          style={{ x, rotate }}
          drag={busy ? false : "x"}
          dragConstraints={{ left: 0, right: 0 }}
          onDragEnd={onDragEnd}
        >
          <TutorCard tutor={top} />
          <motion.div
            style={{ opacity: likeOp }}
            className="pointer-events-none absolute left-6 top-8 rounded-lg border-4 border-emerald-400 px-3 py-1 text-lg font-black uppercase text-emerald-400"
          >
            {t.like}
          </motion.div>
          <motion.div
            style={{ opacity: skipOp }}
            className="pointer-events-none absolute right-6 top-8 rounded-lg border-4 border-zinc-400 px-3 py-1 text-lg font-black uppercase text-zinc-400"
          >
            {t.skip}
          </motion.div>
        </motion.div>
      </div>
      <div className="mt-4 flex justify-center gap-8">
        <button
          type="button"
          aria-label={t.skip}
          disabled={busy}
          onClick={() => void commit("left")}
          className="grid h-16 w-16 place-items-center rounded-full bg-white text-zinc-500 shadow-md"
        >
          <X />
        </button>
        <button
          type="button"
          aria-label={t.like}
          disabled={busy}
          onClick={() => void commit("right")}
          className="grid h-16 w-16 place-items-center rounded-full bg-[var(--rose)] text-white shadow-md"
        >
          <Heart />
        </button>
      </div>
    </div>
  );
}

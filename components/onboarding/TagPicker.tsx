"use client";

import { tagLabel } from "@/lib/tags";
import { useI18n } from "@/lib/i18n";

export function TagPicker({
  tags,
  selected,
  onToggle,
}: {
  tags: readonly string[];
  selected: string[];
  onToggle: (tag: string) => void;
}) {
  const { t } = useI18n();
  return (
    <div className="flex flex-wrap gap-2">
      {tags.map((tag) => {
        const on = selected.includes(tag);
        return (
          <button
            key={tag}
            type="button"
            aria-pressed={on}
            onClick={() => onToggle(tag)}
            className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
              on
                ? "border-[var(--rose)] bg-[var(--rose)] text-white shadow-xs"
                : "border-rose-100 bg-white text-zinc-700 hover:border-rose-200 hover:bg-rose-50/50 sm:bg-[var(--cream)]"
            }`}
          >
            {tagLabel(t, tag)}
          </button>
        );
      })}
    </div>
  );
}

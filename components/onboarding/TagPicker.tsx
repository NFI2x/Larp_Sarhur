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
            onClick={() => onToggle(tag)}
            className={`rounded-full px-4 py-2 text-sm font-medium ${
              on
                ? "bg-[var(--rose)] text-white"
                : "bg-white text-zinc-700"
            }`}
          >
            {tagLabel(t, tag)}
          </button>
        );
      })}
    </div>
  );
}

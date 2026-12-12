import { GYS_TAG, STUDENT_TAGS, SUBJECT_TAGS } from "@/convex/lib/constants";
import type { Messages } from "@/lib/i18n";

export { GYS_TAG, STUDENT_TAGS, SUBJECT_TAGS };

export function withoutGys(tags: string[]): string[] {
  return tags.filter((tag) => tag !== GYS_TAG);
}

const LABEL_KEYS = {
  Math: "tagMath",
  English: "tagEnglish",
  Physics: "tagPhysics",
  Chemistry: "tagChemistry",
  Programming: "tagProgramming",
  SAT: "tagSat",
  Thai: "tagThai",
  "Social Studies": "tagSocial",
  GYS: "tagGys",
} as const;

export function tagLabel(t: Messages, tag: string): string {
  const key = LABEL_KEYS[tag as keyof typeof LABEL_KEYS];
  return key ? t[key] : tag;
}

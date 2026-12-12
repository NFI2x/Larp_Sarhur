import { GYS_TAG } from "./constants";

export function withoutGys(tags: string[]): string[] {
  return tags.filter((tag) => tag !== GYS_TAG);
}

export function tutorMatchesTags(subjects: string[], tags: string[]): boolean {
  const wanted = withoutGys(tags);
  if (wanted.length === 0) return true;
  return wanted.some((tag) => subjects.includes(tag));
}

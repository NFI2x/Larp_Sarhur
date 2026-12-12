import { GYS_TAG } from "./constants";

export function tutorMatchesTags(
  subjects: string[],
  acceptsGys: boolean,
  tags: string[],
): boolean {
  if (tags.length === 0) return true;
  const wantGys = tags.includes(GYS_TAG);
  const wanted = tags.filter((tag) => tag !== GYS_TAG);
  const subjectOk =
    wanted.length === 0 || wanted.some((tag) => subjects.includes(tag));
  return subjectOk && (!wantGys || acceptsGys);
}

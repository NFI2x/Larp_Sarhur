export const DEMO_ACCEPT_DELAY_MS = 1500;
export const DEMO_GREETING_DELAY_MS = 400;
export const DEMO_REPLY_DELAY_MS = 1200;
export const DEMO_PROPOSAL_DELAY_MS = 5000;
export const DEMO_CLASS_IN_MS = 60_000;
export const DEMO_REMINDER_OFFSET_MS = 30_000;
export const TYPING_TTL_MS = 2500;
export const HOMEWORK_ANALYZE_DELAY_MS = 400;
export const HOMEWORK_MAX_BYTES = 4 * 1024 * 1024;
export const PLOY_NAME = "Kru Ploy";
export const GYS_TAG = "GYS";
export const SUBJECT_TAGS = [
  "Math",
  "English",
  "Physics",
  "Chemistry",
  "Programming",
  "SAT",
  "Thai",
  "Social Studies",
] as const;
export const STUDENT_TAGS = [...SUBJECT_TAGS, GYS_TAG] as const;

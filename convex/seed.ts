import { v } from "convex/values";
import { internalMutation } from "./_generated/server";
import { PLOY_NAME } from "./lib/constants";

type SeedTutor = {
  displayName: string;
  locale: "th" | "en";
  subjects: string[];
  levels: string[];
  pricePerHour: number;
  rating: number;
  bio: string;
  teachingMode: "online" | "onsite" | "both";
  photoUrl: string;
  isOnline: boolean;
  acceptsGys?: boolean;
};

const TUTORS: SeedTutor[] = [
  {
    displayName: PLOY_NAME,
    locale: "th",
    subjects: ["Math"],
    levels: ["M.3–M.6", "University"],
    pricePerHour: 450,
    rating: 4.9,
    bio: "ติวคณิตให้เข้าใจ ไม่ท่องจำ สอบเข้ามหาลัยและตะลุยโจทย์โอลิมปิกเบื้องต้น",
    teachingMode: "both",
    photoUrl: "https://api.dicebear.com/9.x/adventurer/png?seed=Ploy&backgroundColor=ffd5dc",
    isOnline: true,
    acceptsGys: true,
  },
  {
    displayName: "Kru Arm",
    locale: "th",
    subjects: ["Physics"],
    levels: ["M.4–M.6"],
    pricePerHour: 500,
    rating: 4.8,
    bio: "ฟิสิกส์ที่เห็นภาพ สอนด้วยการทดลองในชีวิตประจำวัน",
    teachingMode: "online",
    photoUrl: "https://api.dicebear.com/9.x/adventurer/png?seed=Arm&backgroundColor=c0aede",
    isOnline: true,
  },
  {
    displayName: "Teacher May",
    locale: "en",
    subjects: ["English"],
    levels: ["A2–C1", "IELTS"],
    pricePerHour: 600,
    rating: 4.95,
    bio: "Conversation-first English. IELTS speaking & writing from a former examiner trainer.",
    teachingMode: "online",
    photoUrl: "https://api.dicebear.com/9.x/adventurer/png?seed=May&backgroundColor=b6e3f4",
    isOnline: true,
  },
  {
    displayName: "Dev Ton",
    locale: "th",
    subjects: ["Programming"],
    levels: ["Beginner", "University"],
    pricePerHour: 700,
    rating: 4.7,
    bio: "Python, JS และโครงสร้างข้อมูล สำหรับเด็ก ม.ปลาย และปี 1",
    teachingMode: "both",
    photoUrl: "https://api.dicebear.com/9.x/adventurer/png?seed=Ton&backgroundColor=d1d4f9",
    isOnline: false,
  },
  {
    displayName: "Kru Nok",
    locale: "th",
    subjects: ["Chemistry"],
    levels: ["M.4–M.6"],
    pricePerHour: 480,
    rating: 4.6,
    bio: "เคมีอินทรีย์และปริมาณสารสัมพันธ์ เน้นทำโจทย์เข้ามหาลัย",
    teachingMode: "onsite",
    photoUrl: "https://api.dicebear.com/9.x/adventurer/png?seed=Nok&backgroundColor=ffdfbf",
    isOnline: false,
  },
  {
    displayName: "Ajarn Bee",
    locale: "en",
    subjects: ["English", "SAT"],
    levels: ["High school"],
    pricePerHour: 800,
    rating: 4.85,
    bio: "SAT Reading & Writing. Calm, structured sessions with weekly drills.",
    teachingMode: "online",
    photoUrl: "https://api.dicebear.com/9.x/adventurer/png?seed=Bee&backgroundColor=c0aede",
    isOnline: true,
  },
  {
    displayName: "Kru Golf",
    locale: "th",
    subjects: ["Math", "Programming"],
    levels: ["M.1–M.6"],
    pricePerHour: 400,
    rating: 4.5,
    bio: "คณิต + เขียนโปรแกรมสำหรับเด็ก ม.ต้น ที่อยากเริ่มโค้ดเป็น",
    teachingMode: "both",
    photoUrl: "https://api.dicebear.com/9.x/adventurer/png?seed=Golf&backgroundColor=b6e3f4",
    isOnline: true,
    acceptsGys: true,
  },
  {
    displayName: "Kru Fern",
    locale: "th",
    subjects: ["Thai", "Social Studies"],
    levels: ["P.4–M.3"],
    pricePerHour: 350,
    rating: 4.75,
    bio: "ภาษาไทยและสังคม เน้นเขียนเรียงความและวิเคราะห์ข่าว",
    teachingMode: "onsite",
    photoUrl: "https://api.dicebear.com/9.x/adventurer/png?seed=Fern&backgroundColor=ffd5dc",
    isOnline: false,
  },
];

export const run = internalMutation({
  args: {},
  returns: v.object({ tutors: v.number() }),
  handler: async (ctx) => {
    const existing = await ctx.db
      .query("tutorProfiles")
      .withIndex("by_isDemoBot", (q) => q.eq("isDemoBot", true))
      .take(20);

    const byName = new Map<string, (typeof existing)[number]>();
    for (const profile of existing) {
      const user = await ctx.db.get("users", profile.userId);
      if (user) byName.set(user.displayName, profile);
    }

    const keep = new Set<string>();
    for (const tutor of TUTORS) {
      keep.add(tutor.displayName);
      const found = byName.get(tutor.displayName);
      if (found) {
        await ctx.db.patch("users", found.userId, {
          displayName: tutor.displayName,
          locale: tutor.locale,
          role: "tutor",
        });
        await ctx.db.patch("tutorProfiles", found._id, {
          subjects: tutor.subjects,
          levels: tutor.levels,
          pricePerHour: tutor.pricePerHour,
          rating: tutor.rating,
          bio: tutor.bio,
          teachingMode: tutor.teachingMode,
          isDemoBot: true,
          photoUrl: tutor.photoUrl,
          isOnline: tutor.isOnline,
          acceptsGys: tutor.acceptsGys === true,
        });
      } else {
        const userId = await ctx.db.insert("users", {
          role: "tutor",
          isGuest: false,
          displayName: tutor.displayName,
          locale: tutor.locale,
        });
        await ctx.db.insert("tutorProfiles", {
          userId,
          subjects: tutor.subjects,
          levels: tutor.levels,
          pricePerHour: tutor.pricePerHour,
          rating: tutor.rating,
          bio: tutor.bio,
          teachingMode: tutor.teachingMode,
          isDemoBot: true,
          photoUrl: tutor.photoUrl,
          isOnline: tutor.isOnline,
          acceptsGys: tutor.acceptsGys === true,
        });
      }
    }

    for (const profile of existing) {
      const user = await ctx.db.get("users", profile.userId);
      if (user && !keep.has(user.displayName)) {
        await ctx.db.delete("tutorProfiles", profile._id);
      }
    }
    return { tutors: TUTORS.length };
  },
});

import { v } from "convex/values";
import { query } from "./_generated/server";
import { requireRole } from "./lib/auth";
import { teachingModeValidator } from "./schema";

const tutorCardValidator = v.object({
  tutorId: v.id("users"),
  profileId: v.id("tutorProfiles"),
  displayName: v.string(),
  subjects: v.array(v.string()),
  levels: v.array(v.string()),
  pricePerHour: v.number(),
  rating: v.number(),
  bio: v.string(),
  teachingMode: teachingModeValidator,
  photoUrl: v.union(v.string(), v.null()),
  isOnline: v.boolean(),
});

export const listDiscover = query({
  args: {
    subject: v.optional(v.string()),
    maxPrice: v.optional(v.number()),
    mode: v.optional(teachingModeValidator),
  },
  returns: v.array(tutorCardValidator),
  handler: async (ctx, args) => {
    const { userId } = await requireRole(ctx, "student");

    const swipes = await ctx.db
      .query("swipes")
      .withIndex("by_student", (q) => q.eq("studentId", userId))
      .take(200);
    const swiped = new Set(swipes.map((s) => s.tutorId));

    const profiles = await ctx.db
      .query("tutorProfiles")
      .withIndex("by_isDemoBot", (q) => q.eq("isDemoBot", true))
      .take(20);

    const cards = [];
    for (const profile of profiles) {
      if (swiped.has(profile.userId)) continue;
      if (args.subject && !profile.subjects.includes(args.subject)) continue;
      if (args.maxPrice !== undefined && profile.pricePerHour > args.maxPrice) {
        continue;
      }
      if (
        args.mode &&
        args.mode !== "both" &&
        profile.teachingMode !== "both" &&
        profile.teachingMode !== args.mode
      ) {
        continue;
      }
      const tutor = await ctx.db.get("users", profile.userId);
      if (tutor === null) continue;
      cards.push({
        tutorId: profile.userId,
        profileId: profile._id,
        displayName: tutor.displayName,
        subjects: profile.subjects,
        levels: profile.levels,
        pricePerHour: profile.pricePerHour,
        rating: profile.rating,
        bio: profile.bio,
        teachingMode: profile.teachingMode,
        photoUrl: profile.photoUrl ?? null,
        isOnline: profile.isOnline,
      });
    }
    cards.sort((a, b) => {
      if (a.displayName === "Kru Ploy") return -1;
      if (b.displayName === "Kru Ploy") return 1;
      return a.displayName.localeCompare(b.displayName);
    });
    return cards;
  },
});

export const subjects = query({
  args: {},
  returns: v.array(v.string()),
  handler: async (ctx) => {
    await requireRole(ctx, "student");
    const profiles = await ctx.db
      .query("tutorProfiles")
      .withIndex("by_isDemoBot", (q) => q.eq("isDemoBot", true))
      .take(20);
    const set = new Set<string>();
    for (const p of profiles) {
      for (const s of p.subjects) set.add(s);
    }
    return [...set].sort();
  },
});

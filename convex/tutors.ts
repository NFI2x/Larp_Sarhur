import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAuthedUser, requireRole, requireUser } from "./lib/auth";
import { SUBJECT_TAGS } from "./lib/constants";
import { tutorMatchesTags } from "./lib/tags";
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
  acceptsGys: v.boolean(),
});

export const listDiscover = query({
  args: {
    subject: v.optional(v.string()),
    maxPrice: v.optional(v.number()),
    mode: v.optional(teachingModeValidator),
  },
  returns: v.array(tutorCardValidator),
  handler: async (ctx, args) => {
    const authed = await getAuthedUser(ctx);
    if (authed === null || authed.user.role !== "student") return [];
    const { userId, user } = authed;

    const swipes = await ctx.db
      .query("swipes")
      .withIndex("by_student", (q) => q.eq("studentId", userId))
      .take(200);
    const swiped = new Set(swipes.map((s) => s.tutorId));

    const demo = await ctx.db
      .query("tutorProfiles")
      .withIndex("by_isDemoBot", (q) => q.eq("isDemoBot", true))
      .take(20);
    const live = await ctx.db
      .query("tutorProfiles")
      .withIndex("by_isDemoBot", (q) => q.eq("isDemoBot", false))
      .take(20);
    const profiles = [...demo, ...live];
    const interestTags = user.interestTags ?? [];

    const cards = [];
    for (const profile of profiles) {
      if (profile.userId === userId) continue;
      if (swiped.has(profile.userId)) continue;
      const acceptsGys = profile.acceptsGys === true;
      if (!tutorMatchesTags(profile.subjects, interestTags)) {
        continue;
      }
      if (args.subject && !profile.subjects.includes(args.subject)) continue;
      if (
        args.maxPrice !== undefined &&
        !acceptsGys &&
        profile.pricePerHour > args.maxPrice
      ) {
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
      if (tutor.role !== undefined && tutor.role !== "tutor") continue;
      const displayName = (tutor.displayName ?? "").trim() || "Tutor";
      cards.push({
        tutorId: profile.userId,
        profileId: profile._id,
        displayName,
        subjects: profile.subjects,
        levels: profile.levels,
        pricePerHour: acceptsGys ? 0 : profile.pricePerHour,
        rating: profile.rating,
        bio: profile.bio,
        teachingMode: profile.teachingMode,
        photoUrl: profile.photoUrl ?? null,
        isOnline: profile.isOnline,
        acceptsGys,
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
    const authed = await getAuthedUser(ctx);
    if (authed === null || authed.user.role !== "student") return [];
    const demo = await ctx.db
      .query("tutorProfiles")
      .withIndex("by_isDemoBot", (q) => q.eq("isDemoBot", true))
      .take(20);
    const live = await ctx.db
      .query("tutorProfiles")
      .withIndex("by_isDemoBot", (q) => q.eq("isDemoBot", false))
      .take(20);
    const set = new Set<string>();
    for (const p of [...demo, ...live]) {
      for (const s of p.subjects) set.add(s);
    }
    return [...set].sort();
  },
});

const mineValidator = v.union(
  v.null(),
  v.object({
    displayName: v.string(),
    subjects: v.array(v.string()),
    pricePerHour: v.number(),
    bio: v.string(),
    teachingMode: teachingModeValidator,
    acceptsGys: v.boolean(),
    isOnline: v.boolean(),
    accumulatedMinutes: v.number(),
  }),
);

export const mine = query({
  args: {},
  returns: mineValidator,
  handler: async (ctx) => {
    const { userId, user } = await requireUser(ctx);
    const profile = await ctx.db
      .query("tutorProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .unique();
    if (profile === null) return null;
    const acceptsGys = profile.acceptsGys === true;
    const classes = await ctx.db
      .query("appointments")
      .withIndex("by_tutor", (q) => q.eq("tutorId", userId))
      .take(200);
    let accumulatedMinutes = 0;
    for (const row of classes) {
      if (row.status === "accepted") accumulatedMinutes += row.durationMin;
    }
    return {
      displayName: user.displayName,
      subjects: profile.subjects,
      pricePerHour: acceptsGys ? 0 : profile.pricePerHour,
      bio: profile.bio,
      teachingMode: profile.teachingMode,
      acceptsGys,
      isOnline: profile.isOnline,
      accumulatedMinutes,
    };
  },
});

export const upsertMine = mutation({
  args: {
    displayName: v.string(),
    subjects: v.array(v.string()),
    pricePerHour: v.number(),
    bio: v.string(),
    teachingMode: teachingModeValidator,
    acceptsGys: v.boolean(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const { userId } = await requireRole(ctx, "tutor");
    const allowed = new Set<string>(SUBJECT_TAGS);
    const subjects = [...new Set(args.subjects)].filter((s) => allowed.has(s));
    if (subjects.length === 0) {
      throw new Error("Pick at least one subject");
    }
    const pricePerHour = args.acceptsGys
      ? 0
      : Math.round(args.pricePerHour);
    if (
      !args.acceptsGys &&
      (!Number.isFinite(pricePerHour) ||
        pricePerHour < 50 ||
        pricePerHour > 5000)
    ) {
      throw new Error("Invalid hourly rate");
    }
    const displayName = args.displayName.trim();
    if (displayName.length === 0) {
      throw new Error("Display name required");
    }
    await ctx.db.patch("users", userId, { displayName });
    const existing = await ctx.db
      .query("tutorProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .unique();
    const fields = {
      subjects,
      levels: ["All"],
      pricePerHour,
      bio: args.bio.trim(),
      teachingMode: args.teachingMode,
      acceptsGys: args.acceptsGys,
      isOnline: true,
      isDemoBot: false,
    };
    if (existing) {
      await ctx.db.patch("tutorProfiles", existing._id, fields);
    } else {
      await ctx.db.insert("tutorProfiles", {
        userId,
        rating: 5,
        ...fields,
      });
    }
    return null;
  },
});

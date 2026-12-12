import { v } from "convex/values";
import { query } from "./_generated/server";
import { requireMatchMember, requireRole } from "./lib/auth";
import { matchStatusValidator, teachingModeValidator } from "./schema";

const matchListItem = v.object({
  matchId: v.id("matches"),
  status: matchStatusValidator,
  tutorId: v.id("users"),
  displayName: v.string(),
  photoUrl: v.union(v.string(), v.null()),
  subjects: v.array(v.string()),
  lastMessage: v.union(v.string(), v.null()),
  lastMessageAt: v.union(v.number(), v.null()),
});

export const listMine = query({
  args: {},
  returns: v.array(matchListItem),
  handler: async (ctx) => {
    const { userId } = await requireRole(ctx, "student");
    const matches = await ctx.db
      .query("matches")
      .withIndex("by_student", (q) => q.eq("studentId", userId))
      .take(50);

    const items = [];
    for (const match of matches) {
      if (match.status !== "ACCEPTED") continue;
      const tutor = await ctx.db.get("users", match.tutorId);
      const profile = await ctx.db
        .query("tutorProfiles")
        .withIndex("by_userId", (q) => q.eq("userId", match.tutorId))
        .unique();
      const last = await ctx.db
        .query("messages")
        .withIndex("by_match", (q) => q.eq("matchId", match._id))
        .order("desc")
        .take(1);
      items.push({
        matchId: match._id,
        status: match.status,
        tutorId: match.tutorId,
        displayName: tutor?.displayName ?? "Tutor",
        photoUrl: profile?.photoUrl ?? null,
        subjects: profile?.subjects ?? [],
        lastMessage: last[0]?.body ?? null,
        lastMessageAt: last[0]?._creationTime ?? null,
      });
    }
    items.sort((a, b) => (b.lastMessageAt ?? 0) - (a.lastMessageAt ?? 0));
    return items;
  },
});

export const get = query({
  args: { matchId: v.id("matches") },
  returns: v.union(
    v.null(),
    v.object({
      matchId: v.id("matches"),
      status: matchStatusValidator,
      studentId: v.id("users"),
      tutorId: v.id("users"),
      displayName: v.string(),
      photoUrl: v.union(v.string(), v.null()),
      subjects: v.array(v.string()),
      teachingMode: v.union(teachingModeValidator, v.null()),
      isOnline: v.boolean(),
    }),
  ),
  handler: async (ctx, args) => {
    const { match } = await requireMatchMember(ctx, args.matchId);
    const tutor = await ctx.db.get("users", match.tutorId);
    const profile = await ctx.db
      .query("tutorProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", match.tutorId))
      .unique();
    return {
      matchId: match._id,
      status: match.status,
      studentId: match.studentId,
      tutorId: match.tutorId,
      displayName: tutor?.displayName ?? "Tutor",
      photoUrl: profile?.photoUrl ?? null,
      subjects: profile?.subjects ?? [],
      teachingMode: profile?.teachingMode ?? null,
      isOnline: profile?.isOnline ?? false,
    };
  },
});

export const watchPending = query({
  args: { matchId: v.optional(v.id("matches")) },
  returns: v.union(
    v.null(),
    v.object({
      matchId: v.id("matches"),
      status: matchStatusValidator,
      displayName: v.string(),
      photoUrl: v.union(v.string(), v.null()),
    }),
  ),
  handler: async (ctx, args) => {
    const { userId } = await requireRole(ctx, "student");
    if (args.matchId === undefined) return null;
    const match = await ctx.db.get("matches", args.matchId);
    if (match === null || match.studentId !== userId) return null;
    const tutor = await ctx.db.get("users", match.tutorId);
    const profile = await ctx.db
      .query("tutorProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", match.tutorId))
      .unique();
    return {
      matchId: match._id,
      status: match.status,
      displayName: tutor?.displayName ?? "Tutor",
      photoUrl: profile?.photoUrl ?? null,
    };
  },
});

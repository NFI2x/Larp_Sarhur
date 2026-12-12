import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import {
  getAuthedUser,
  requireMatchMember,
  requireRole,
  requireUser,
} from "./lib/auth";
import { withoutGys } from "./lib/tags";
import { insertNotification } from "./notifications";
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
    const { userId, user } = await requireUser(ctx);
    const isTutor = user.role === "tutor";
    const matches = isTutor
      ? await ctx.db
          .query("matches")
          .withIndex("by_tutor", (q) => q.eq("tutorId", userId))
          .take(50)
      : await ctx.db
          .query("matches")
          .withIndex("by_student", (q) => q.eq("studentId", userId))
          .take(50);

    const items = [];
    for (const match of matches) {
      if (isTutor && match.status !== "ACCEPTED") continue;
      const otherId = isTutor ? match.studentId : match.tutorId;
      const other = await ctx.db.get("users", otherId);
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
        displayName: other?.displayName ?? (isTutor ? "Student" : "Tutor"),
        photoUrl: isTutor ? null : (profile?.photoUrl ?? null),
        subjects: isTutor
          ? withoutGys(other?.interestTags ?? [])
          : (profile?.subjects ?? []),
        lastMessage: last[0]?.body ?? null,
        lastMessageAt: last[0]?._creationTime ?? null,
      });
    }
    items.sort((a, b) => (b.lastMessageAt ?? 0) - (a.lastMessageAt ?? 0));
    return items;
  },
});

const interestedItem = v.object({
  matchId: v.id("matches"),
  displayName: v.string(),
  interestTags: v.array(v.string()),
});

export const listInterested = query({
  args: {},
  returns: v.array(interestedItem),
  handler: async (ctx) => {
    const authed = await getAuthedUser(ctx);
    if (authed === null || authed.user.role !== "tutor") return [];
    const { userId } = authed;
    const matches = await ctx.db
      .query("matches")
      .withIndex("by_tutor", (q) => q.eq("tutorId", userId))
      .take(50);
    const items = [];
    for (const match of matches) {
      if (match.status !== "PENDING") continue;
      const student = await ctx.db.get("users", match.studentId);
      items.push({
        matchId: match._id,
        displayName: student?.displayName ?? "Student",
        interestTags: withoutGys(student?.interestTags ?? []),
      });
    }
    return items;
  },
});

export const accept = mutation({
  args: { matchId: v.id("matches") },
  returns: v.null(),
  handler: async (ctx, args) => {
    const { userId } = await requireRole(ctx, "tutor");
    const match = await ctx.db.get("matches", args.matchId);
    if (match === null || match.tutorId !== userId) {
      throw new Error("Forbidden");
    }
    if (match.status !== "PENDING") return null;
    await ctx.db.patch("matches", args.matchId, { status: "ACCEPTED" });
    const student = await ctx.db.get("users", match.studentId);
    const tutor = await ctx.db.get("users", match.tutorId);
    const locale = student?.locale ?? "en";
    await insertNotification(ctx, {
      userId: match.studentId,
      type: "match",
      title: locale === "th" ? "แมตช์แล้ว!" : "It's a Match!",
      body:
        locale === "th"
          ? `คุณแมตช์กับ ${tutor?.displayName ?? "ติวเตอร์"} แล้ว`
          : `You matched with ${tutor?.displayName ?? "a tutor"}`,
      link: `/student/chat/${args.matchId}`,
    });
    return null;
  },
});

export const decline = mutation({
  args: { matchId: v.id("matches") },
  returns: v.null(),
  handler: async (ctx, args) => {
    const { userId } = await requireRole(ctx, "tutor");
    const match = await ctx.db.get("matches", args.matchId);
    if (match === null || match.tutorId !== userId) {
      throw new Error("Forbidden");
    }
    if (match.status !== "PENDING") return null;
    await ctx.db.delete("matches", args.matchId);
    return null;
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
    const { userId, match } = await requireMatchMember(ctx, args.matchId);
    const viewingAsTutor = userId === match.tutorId;
    const otherId = viewingAsTutor ? match.studentId : match.tutorId;
    const other = await ctx.db.get("users", otherId);
    const profile = await ctx.db
      .query("tutorProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", match.tutorId))
      .unique();
    return {
      matchId: match._id,
      status: match.status,
      studentId: match.studentId,
      tutorId: match.tutorId,
      displayName: other?.displayName ?? (viewingAsTutor ? "Student" : "Tutor"),
      photoUrl: viewingAsTutor ? null : (profile?.photoUrl ?? null),
      subjects: viewingAsTutor
        ? withoutGys(other?.interestTags ?? [])
        : (profile?.subjects ?? []),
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

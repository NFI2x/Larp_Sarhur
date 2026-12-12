import { v } from "convex/values";
import { internal } from "./_generated/api";
import { mutation } from "./_generated/server";
import { DEMO_ACCEPT_DELAY_MS } from "./lib/constants";
import { requireRole } from "./lib/auth";
import { trackJob } from "./lib/jobs";
import { swipeDirectionValidator } from "./schema";

export const swipe = mutation({
  args: {
    tutorId: v.id("users"),
    direction: swipeDirectionValidator,
  },
  returns: v.union(
    v.null(),
    v.object({
      matchId: v.id("matches"),
      status: v.literal("PENDING"),
    }),
  ),
  handler: async (ctx, args) => {
    const { userId } = await requireRole(ctx, "student");
    if (args.tutorId === userId) {
      throw new Error("Cannot swipe yourself");
    }

    const existingSwipe = await ctx.db
      .query("swipes")
      .withIndex("by_student_tutor", (q) =>
        q.eq("studentId", userId).eq("tutorId", args.tutorId),
      )
      .unique();
    if (existingSwipe !== null) {
      throw new Error("Already swiped this tutor");
    }

    const profile = await ctx.db
      .query("tutorProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", args.tutorId))
      .unique();
    if (profile === null) {
      throw new Error("Tutor not found");
    }

    await ctx.db.insert("swipes", {
      studentId: userId,
      tutorId: args.tutorId,
      direction: args.direction,
    });

    if (args.direction !== "right") {
      return null;
    }

    const existingMatch = await ctx.db
      .query("matches")
      .withIndex("by_pair", (q) =>
        q.eq("studentId", userId).eq("tutorId", args.tutorId),
      )
      .unique();
    if (existingMatch !== null) {
      return { matchId: existingMatch._id, status: "PENDING" as const };
    }

    const matchId = await ctx.db.insert("matches", {
      studentId: userId,
      tutorId: args.tutorId,
      status: "PENDING",
      botGreeted: false,
      botReplied: false,
      botProposed: false,
    });

    const jobId = await ctx.scheduler.runAfter(
      DEMO_ACCEPT_DELAY_MS,
      internal.demo.tutorBot.acceptMatch,
      { matchId },
    );
    await trackJob(ctx, userId, jobId);

    return { matchId, status: "PENDING" as const };
  },
});

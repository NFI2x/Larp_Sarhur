import { v } from "convex/values";
import { mutation } from "../_generated/server";
import { requireUser } from "../lib/auth";
import { cancelUserJobs } from "../lib/jobs";

export const run = mutation({
  args: {},
  returns: v.null(),
  handler: async (ctx) => {
    const { userId } = await requireUser(ctx);
    await cancelUserJobs(ctx, userId);

    const asStudent = await ctx.db
      .query("matches")
      .withIndex("by_student", (q) => q.eq("studentId", userId))
      .take(50);
    const asTutor = await ctx.db
      .query("matches")
      .withIndex("by_tutor", (q) => q.eq("tutorId", userId))
      .take(50);
    const seen = new Set<string>();
    const matches = [];
    for (const match of [...asStudent, ...asTutor]) {
      if (seen.has(match._id)) continue;
      seen.add(match._id);
      matches.push(match);
    }

    for (const match of matches) {
      const messages = await ctx.db
        .query("messages")
        .withIndex("by_match", (q) => q.eq("matchId", match._id))
        .take(100);
      for (const m of messages) {
        if (m.storageId !== undefined) {
          await ctx.storage.delete(m.storageId);
        }
        await ctx.db.delete("messages", m._id);
      }
      const typing = await ctx.db
        .query("typing")
        .withIndex("by_match", (q) => q.eq("matchId", match._id))
        .take(20);
      for (const t of typing) {
        await ctx.db.delete("typing", t._id);
      }
      const appts = await ctx.db
        .query("appointments")
        .withIndex("by_match", (q) => q.eq("matchId", match._id))
        .take(20);
      for (const a of appts) {
        if (a.reminderJobId) {
          try {
            await ctx.scheduler.cancel(a.reminderJobId);
          } catch {
            // already ran
          }
        }
        await ctx.db.delete("appointments", a._id);
      }
      await ctx.db.delete("matches", match._id);
    }

    const swipes = await ctx.db
      .query("swipes")
      .withIndex("by_student", (q) => q.eq("studentId", userId))
      .take(200);
    for (const s of swipes) {
      await ctx.db.delete("swipes", s._id);
    }

    const notes = await ctx.db
      .query("notifications")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .take(100);
    for (const n of notes) {
      await ctx.db.delete("notifications", n._id);
    }

    return null;
  },
});

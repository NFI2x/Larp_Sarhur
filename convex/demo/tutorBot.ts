import { v } from "convex/values";
import { internal } from "../_generated/api";
import { internalMutation } from "../_generated/server";
import {
  DEMO_CLASS_IN_MS,
  DEMO_GREETING_DELAY_MS,
} from "../lib/constants";
import { trackJob } from "../lib/jobs";
import { insertNotification } from "../notifications";

export const acceptMatch = internalMutation({
  args: { matchId: v.id("matches") },
  returns: v.null(),
  handler: async (ctx, args) => {
    const match = await ctx.db.get("matches", args.matchId);
    if (match === null || match.status !== "PENDING") {
      return null;
    }
    const profile = await ctx.db
      .query("tutorProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", match.tutorId))
      .unique();
    if (profile === null || !profile.isDemoBot) {
      return null;
    }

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

    const jobId = await ctx.scheduler.runAfter(
      DEMO_GREETING_DELAY_MS,
      internal.demo.tutorBot.sendGreeting,
      { matchId: args.matchId },
    );
    await trackJob(ctx, match.studentId, jobId);
    return null;
  },
});

export const sendGreeting = internalMutation({
  args: { matchId: v.id("matches") },
  returns: v.null(),
  handler: async (ctx, args) => {
    const match = await ctx.db.get("matches", args.matchId);
    if (match === null || match.status !== "ACCEPTED" || match.botGreeted) {
      return null;
    }
    const profile = await ctx.db
      .query("tutorProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", match.tutorId))
      .unique();
    if (profile === null || !profile.isDemoBot) return null;

    const student = await ctx.db.get("users", match.studentId);
    const locale = student?.locale ?? "en";
    const body =
      locale === "th"
        ? "สวัสดีค่ะ! ยินดีที่ได้แมตช์กัน บอกครูได้เลยนะคะว่าอยากเริ่มตรงไหน"
        : "Hi! So glad we matched. Tell me what you'd like to work on first.";

    await ctx.db.insert("messages", {
      matchId: args.matchId,
      senderId: match.tutorId,
      type: "text",
      body,
    });
    await ctx.db.patch("matches", args.matchId, { botGreeted: true });
    return null;
  },
});

export const replyTo = internalMutation({
  args: { matchId: v.id("matches") },
  returns: v.null(),
  handler: async (ctx, args) => {
    const match = await ctx.db.get("matches", args.matchId);
    if (match === null || match.status !== "ACCEPTED" || match.botReplied) {
      return null;
    }
    const profile = await ctx.db
      .query("tutorProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", match.tutorId))
      .unique();
    if (profile === null || !profile.isDemoBot) return null;

    const student = await ctx.db.get("users", match.studentId);
    const locale = student?.locale ?? "en";
    const subject = profile.subjects[0] ?? "our subject";
    const body =
      locale === "th"
        ? `ได้เลยค่ะ ครูจัดคาบ${subject}ให้ได้ เดี๋ยวส่งเวลานัดเรียนให้นะคะ`
        : `Sounds good — I can help with ${subject}. I'll send a time that works in a moment.`;

    await ctx.db.insert("messages", {
      matchId: args.matchId,
      senderId: match.tutorId,
      type: "text",
      body,
    });
    await ctx.db.patch("matches", args.matchId, { botReplied: true });
    return null;
  },
});

export const sendProposal = internalMutation({
  args: { matchId: v.id("matches") },
  returns: v.null(),
  handler: async (ctx, args) => {
    const match = await ctx.db.get("matches", args.matchId);
    if (match === null || match.status !== "ACCEPTED" || match.botProposed) {
      return null;
    }
    const profile = await ctx.db
      .query("tutorProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", match.tutorId))
      .unique();
    if (profile === null || !profile.isDemoBot) return null;

    const student = await ctx.db.get("users", match.studentId);
    const locale = student?.locale ?? "en";
    const subject = profile.subjects[0] ?? "Lesson";
    const startAt = Date.now() + DEMO_CLASS_IN_MS;
    const durationMin = 60;
    const location = "https://meet.tiwder.demo/ploy";
    const price = profile.acceptsGys === true ? 0 : profile.pricePerHour;

    const appointmentId = await ctx.db.insert("appointments", {
      matchId: args.matchId,
      studentId: match.studentId,
      tutorId: match.tutorId,
      startAt,
      durationMin,
      subject,
      location,
      price,
      status: "proposed",
    });

    const body =
      locale === "th"
        ? `นัดเรียน ${subject} ${durationMin} นาที`
        : `${subject} class · ${durationMin} min`;

    await ctx.db.insert("messages", {
      matchId: args.matchId,
      senderId: match.tutorId,
      type: "appointment_proposal",
      body,
      appointmentId,
    });
    await ctx.db.patch("matches", args.matchId, { botProposed: true });

    await insertNotification(ctx, {
      userId: match.studentId,
      type: "appointment_proposed",
      title: locale === "th" ? "มีนัดเรียนใหม่" : "New class proposal",
      body,
      link: `/student/chat/${args.matchId}`,
    });
    return null;
  },
});

export const saveHomeworkReply = internalMutation({
  args: {
    matchId: v.id("matches"),
    body: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const match = await ctx.db.get("matches", args.matchId);
    if (match === null || match.status !== "ACCEPTED") {
      return null;
    }
    const profile = await ctx.db
      .query("tutorProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", match.tutorId))
      .unique();
    if (profile === null || !profile.isDemoBot) return null;

    await ctx.db.insert("messages", {
      matchId: args.matchId,
      senderId: match.tutorId,
      type: "text",
      body: args.body,
    });

    const typing = await ctx.db
      .query("typing")
      .withIndex("by_match_user", (q) =>
        q.eq("matchId", args.matchId).eq("userId", match.tutorId),
      )
      .unique();
    if (typing) await ctx.db.delete("typing", typing._id);

    if (!match.botProposed) {
      const proposalJob = await ctx.scheduler.runAfter(
        2500,
        internal.demo.tutorBot.sendProposal,
        { matchId: args.matchId },
      );
      await trackJob(ctx, match.studentId, proposalJob);
    }
    return null;
  },
});

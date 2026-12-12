import { paginationOptsValidator } from "convex/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";
import { mutation, query } from "./_generated/server";
import {
  DEMO_PROPOSAL_DELAY_MS,
  DEMO_REPLY_DELAY_MS,
  HOMEWORK_ANALYZE_DELAY_MS,
  HOMEWORK_MAX_BYTES,
  TYPING_TTL_MS,
} from "./lib/constants";
import { requireMatchMember, requireUser } from "./lib/auth";
import { trackJob } from "./lib/jobs";
import { messageTypeValidator } from "./schema";

const messageDoc = v.object({
  _id: v.id("messages"),
  _creationTime: v.number(),
  matchId: v.id("matches"),
  senderId: v.id("users"),
  type: messageTypeValidator,
  body: v.string(),
  storageId: v.optional(v.id("_storage")),
  imageUrl: v.optional(v.string()),
  appointmentId: v.optional(v.id("appointments")),
  readAt: v.optional(v.number()),
  mine: v.boolean(),
});

export const list = query({
  args: {
    matchId: v.id("matches"),
    paginationOpts: paginationOptsValidator,
  },
  returns: v.object({
    page: v.array(messageDoc),
    isDone: v.boolean(),
    continueCursor: v.string(),
    splitCursor: v.optional(v.union(v.string(), v.null())),
    pageStatus: v.optional(
      v.union(
        v.literal("SplitRecommended"),
        v.literal("SplitRequired"),
        v.null(),
      ),
    ),
  }),
  handler: async (ctx, args) => {
    const { userId, match } = await requireMatchMember(ctx, args.matchId);
    if (match.status !== "ACCEPTED") {
      return {
        page: [],
        isDone: true,
        continueCursor: "",
      };
    }
    const result = await ctx.db
      .query("messages")
      .withIndex("by_match", (q) => q.eq("matchId", args.matchId))
      .order("desc")
      .paginate(args.paginationOpts);
    const page = await Promise.all(
      result.page.map(async (m) => {
        const imageUrl =
          m.storageId !== undefined
            ? ((await ctx.storage.getUrl(m.storageId)) ?? undefined)
            : undefined;
        return { ...m, mine: m.senderId === userId, imageUrl };
      }),
    );
    return {
      ...result,
      page,
    };
  },
});

export const generateUploadUrl = mutation({
  args: {},
  returns: v.string(),
  handler: async (ctx) => {
    await requireUser(ctx);
    return await ctx.storage.generateUploadUrl();
  },
});

export const send = mutation({
  args: {
    matchId: v.id("matches"),
    body: v.string(),
  },
  returns: v.id("messages"),
  handler: async (ctx, args) => {
    const { userId, match } = await requireMatchMember(ctx, args.matchId);
    if (match.status !== "ACCEPTED") {
      throw new Error("Match is not active");
    }
    const body = args.body.trim();
    if (body.length === 0) {
      throw new Error("Message cannot be empty");
    }
    const messageId = await ctx.db.insert("messages", {
      matchId: args.matchId,
      senderId: userId,
      type: "text",
      body,
    });

    if (userId === match.studentId && !match.botReplied) {
      const profile = await ctx.db
        .query("tutorProfiles")
        .withIndex("by_userId", (q) => q.eq("userId", match.tutorId))
        .unique();
      if (profile?.isDemoBot) {
        const replyJob = await ctx.scheduler.runAfter(
          DEMO_REPLY_DELAY_MS,
          internal.demo.tutorBot.replyTo,
          { matchId: args.matchId },
        );
        await trackJob(ctx, match.studentId, replyJob);
        if (!match.botProposed) {
          const proposalJob = await ctx.scheduler.runAfter(
            DEMO_PROPOSAL_DELAY_MS,
            internal.demo.tutorBot.sendProposal,
            { matchId: args.matchId },
          );
          await trackJob(ctx, match.studentId, proposalJob);
        }
      }
    }

    return messageId;
  },
});

export const sendHomework = mutation({
  args: {
    matchId: v.id("matches"),
    storageId: v.id("_storage"),
  },
  returns: v.id("messages"),
  handler: async (ctx, args) => {
    const { userId, user, match } = await requireMatchMember(ctx, args.matchId);
    if (match.status !== "ACCEPTED") {
      throw new Error("Match is not active");
    }
    if (userId !== match.studentId) {
      throw new Error("Only the student can send homework");
    }
    const meta = await ctx.db.system.get("_storage", args.storageId);
    if (meta === null) {
      throw new Error("File not found");
    }
    if (meta.size > HOMEWORK_MAX_BYTES) {
      throw new Error("Photo is too large");
    }
    const contentType = meta.contentType ?? "";
    if (!contentType.startsWith("image/")) {
      throw new Error("File must be an image");
    }

    const body = user.locale === "th" ? "รูปการบ้าน" : "Homework photo";
    const messageId = await ctx.db.insert("messages", {
      matchId: args.matchId,
      senderId: userId,
      type: "homework_photo",
      body,
      storageId: args.storageId,
    });

    const profile = await ctx.db
      .query("tutorProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", match.tutorId))
      .unique();
    if (profile?.isDemoBot) {
      const existingTyping = await ctx.db
        .query("typing")
        .withIndex("by_match_user", (q) =>
          q.eq("matchId", args.matchId).eq("userId", match.tutorId),
        )
        .unique();
      const expiresAt = Date.now() + 60_000;
      if (existingTyping) {
        await ctx.db.patch("typing", existingTyping._id, { expiresAt });
      } else {
        await ctx.db.insert("typing", {
          matchId: args.matchId,
          userId: match.tutorId,
          expiresAt,
        });
      }
      const analyzeJob = await ctx.scheduler.runAfter(
        HOMEWORK_ANALYZE_DELAY_MS,
        internal.demo.homework.analyze,
        {
          matchId: args.matchId,
          storageId: args.storageId,
          locale: user.locale,
          subject: profile.subjects[0] ?? "this subject",
        },
      );
      await trackJob(ctx, match.studentId, analyzeJob);
    }

    return messageId;
  },
});

export const markRead = mutation({
  args: { matchId: v.id("matches") },
  returns: v.null(),
  handler: async (ctx, args) => {
    const { userId, match } = await requireMatchMember(ctx, args.matchId);
    if (match.status !== "ACCEPTED") return null;
    const unread = await ctx.db
      .query("messages")
      .withIndex("by_match", (q) => q.eq("matchId", args.matchId))
      .order("desc")
      .take(40);
    const now = Date.now();
    for (const m of unread) {
      if (m.senderId !== userId && m.readAt === undefined) {
        await ctx.db.patch("messages", m._id, { readAt: now });
      }
    }
    return null;
  },
});

export const setTyping = mutation({
  args: { matchId: v.id("matches"), typing: v.boolean() },
  returns: v.null(),
  handler: async (ctx, args) => {
    const { userId, match } = await requireMatchMember(ctx, args.matchId);
    if (match.status !== "ACCEPTED") return null;
    const existing = await ctx.db
      .query("typing")
      .withIndex("by_match_user", (q) =>
        q.eq("matchId", args.matchId).eq("userId", userId),
      )
      .unique();
    if (!args.typing) {
      if (existing) await ctx.db.delete("typing", existing._id);
      return null;
    }
    const expiresAt = Date.now() + TYPING_TTL_MS;
    if (existing) {
      await ctx.db.patch("typing", existing._id, { expiresAt });
    } else {
      await ctx.db.insert("typing", {
        matchId: args.matchId,
        userId,
        expiresAt,
      });
    }
    return null;
  },
});

export const typingIndicator = query({
  args: { matchId: v.id("matches") },
  returns: v.boolean(),
  handler: async (ctx, args) => {
    const { userId } = await requireMatchMember(ctx, args.matchId);
    const rows = await ctx.db
      .query("typing")
      .withIndex("by_match", (q) => q.eq("matchId", args.matchId))
      .take(8);
    const now = Date.now();
    return rows.some((r) => r.userId !== userId && r.expiresAt > now);
  },
});

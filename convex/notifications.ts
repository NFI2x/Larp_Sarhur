import { v } from "convex/values";
import { internalMutation, mutation, query } from "./_generated/server";
import type { Doc, Id } from "./_generated/dataModel";
import type { MutationCtx } from "./_generated/server";
import { getAuthedUser, requireUser } from "./lib/auth";
import { notificationTypeValidator } from "./schema";

export async function insertNotification(
  ctx: MutationCtx,
  args: {
    userId: Id<"users">;
    type: Doc<"notifications">["type"];
    title: string;
    body: string;
    link: string;
  },
): Promise<Id<"notifications">> {
  return await ctx.db.insert("notifications", {
    userId: args.userId,
    type: args.type,
    title: args.title,
    body: args.body,
    link: args.link,
    isRead: false,
  });
}

const notificationDoc = v.object({
  _id: v.id("notifications"),
  _creationTime: v.number(),
  userId: v.id("users"),
  type: notificationTypeValidator,
  title: v.string(),
  body: v.string(),
  link: v.string(),
  isRead: v.boolean(),
  readAt: v.optional(v.number()),
});

export const listMine = query({
  args: {},
  returns: v.array(notificationDoc),
  handler: async (ctx) => {
    const authed = await getAuthedUser(ctx);
    if (authed === null) return [];
    const { userId } = authed;
    const rows = await ctx.db
      .query("notifications")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .take(50);
    return rows;
  },
});

export const unreadCount = query({
  args: {},
  returns: v.number(),
  handler: async (ctx) => {
    const authed = await getAuthedUser(ctx);
    if (authed === null) return 0;
    const { userId } = authed;
    const unread = await ctx.db
      .query("notifications")
      .withIndex("by_user_unread", (q) =>
        q.eq("userId", userId).eq("isRead", false),
      )
      .take(50);
    return unread.length;
  },
});

export const markAllRead = mutation({
  args: {},
  returns: v.null(),
  handler: async (ctx) => {
    const { userId } = await requireUser(ctx);
    const unread = await ctx.db
      .query("notifications")
      .withIndex("by_user_unread", (q) =>
        q.eq("userId", userId).eq("isRead", false),
      )
      .take(50);
    const now = Date.now();
    for (const n of unread) {
      await ctx.db.patch("notifications", n._id, { isRead: true, readAt: now });
    }
    return null;
  },
});

export const markRead = mutation({
  args: { notificationId: v.id("notifications") },
  returns: v.null(),
  handler: async (ctx, args) => {
    const { userId } = await requireUser(ctx);
    const n = await ctx.db.get("notifications", args.notificationId);
    if (n === null || n.userId !== userId) {
      throw new Error("Forbidden");
    }
    await ctx.db.patch("notifications", args.notificationId, {
      isRead: true,
      readAt: Date.now(),
    });
    return null;
  },
});

export const sendReminder = internalMutation({
  args: { appointmentId: v.id("appointments") },
  returns: v.null(),
  handler: async (ctx, args) => {
    const appointment = await ctx.db.get("appointments", args.appointmentId);
    if (appointment === null || appointment.status !== "accepted") {
      return null;
    }
    const student = await ctx.db.get("users", appointment.studentId);
    const tutor = await ctx.db.get("users", appointment.tutorId);
    const locale = student?.locale ?? "en";
    const name = tutor?.displayName ?? "your tutor";
    await insertNotification(ctx, {
      userId: appointment.studentId,
      type: "reminder",
      title:
        locale === "th" ? "ใกล้ถึงเวลาเรียนแล้ว" : "Your class starts soon",
      body:
        locale === "th"
          ? `คลาสกับ ${name} กำลังจะเริ่ม`
          : `Your class with ${name} starts soon`,
      link: "/student/schedule",
    });
    return null;
  },
});

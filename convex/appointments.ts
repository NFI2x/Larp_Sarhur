import { v } from "convex/values";
import { internal } from "./_generated/api";
import { mutation, query } from "./_generated/server";
import { DEMO_REMINDER_OFFSET_MS } from "./lib/constants";
import { requireMatchMember, requireRole, requireUser } from "./lib/auth";
import { trackJob } from "./lib/jobs";
import { insertNotification } from "./notifications";
import { appointmentStatusValidator } from "./schema";

const appointmentDoc = v.object({
  _id: v.id("appointments"),
  _creationTime: v.number(),
  matchId: v.id("matches"),
  studentId: v.id("users"),
  tutorId: v.id("users"),
  startAt: v.number(),
  durationMin: v.number(),
  subject: v.string(),
  location: v.string(),
  price: v.number(),
  status: appointmentStatusValidator,
  reminderJobId: v.optional(v.id("_scheduled_functions")),
  tutorName: v.string(),
});

const appointmentView = v.object({
  _id: v.id("appointments"),
  _creationTime: v.number(),
  matchId: v.id("matches"),
  studentId: v.id("users"),
  tutorId: v.id("users"),
  startAt: v.number(),
  durationMin: v.number(),
  subject: v.string(),
  location: v.string(),
  price: v.number(),
  status: appointmentStatusValidator,
  reminderJobId: v.optional(v.id("_scheduled_functions")),
  tutorName: v.string(),
  canRespond: v.boolean(),
});

export const get = query({
  args: { appointmentId: v.id("appointments") },
  returns: v.union(v.null(), appointmentView),
  handler: async (ctx, args) => {
    const appointment = await ctx.db.get("appointments", args.appointmentId);
    if (appointment === null) return null;
    const { userId } = await requireMatchMember(ctx, appointment.matchId);
    const tutor = await ctx.db.get("users", appointment.tutorId);
    return {
      ...appointment,
      tutorName: tutor?.displayName ?? "Tutor",
      canRespond: userId === appointment.studentId,
    };
  },
});

export const propose = mutation({
  args: {
    matchId: v.id("matches"),
    startAt: v.number(),
    durationMin: v.number(),
    subject: v.string(),
    location: v.string(),
    price: v.number(),
  },
  returns: v.id("appointments"),
  handler: async (ctx, args) => {
    const { userId, user, match } = await requireMatchMember(ctx, args.matchId);
    if (user.role !== "tutor" || match.tutorId !== userId) {
      throw new Error("Only the tutor can propose a class");
    }
    if (match.status !== "ACCEPTED") {
      throw new Error("Match is not active");
    }
    const subject = args.subject.trim();
    const location = args.location.trim();
    if (subject.length === 0 || location.length === 0) {
      throw new Error("Subject and location are required");
    }
    if (
      !Number.isFinite(args.startAt) ||
      args.startAt < Date.now() - 60_000
    ) {
      throw new Error("Pick a future time");
    }
    if (
      !Number.isInteger(args.durationMin) ||
      args.durationMin < 15 ||
      args.durationMin > 240
    ) {
      throw new Error("Invalid duration");
    }
    const profile = await ctx.db
      .query("tutorProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .unique();
    const isGys = profile?.acceptsGys === true;
    const price = isGys ? 0 : Math.round(args.price);
    if (!isGys && (!Number.isFinite(price) || price < 0 || price > 20_000)) {
      throw new Error("Invalid price");
    }

    const appointmentId = await ctx.db.insert("appointments", {
      matchId: args.matchId,
      studentId: match.studentId,
      tutorId: match.tutorId,
      startAt: args.startAt,
      durationMin: args.durationMin,
      subject,
      location,
      price,
      status: "proposed",
    });

    const locale = user.locale;
    const body =
      locale === "th"
        ? `นัดเรียน ${subject} ${args.durationMin} นาที`
        : `${subject} class · ${args.durationMin} min`;

    await ctx.db.insert("messages", {
      matchId: args.matchId,
      senderId: userId,
      type: "appointment_proposal",
      body,
      appointmentId,
    });

    const student = await ctx.db.get("users", match.studentId);
    const studentLocale = student?.locale ?? locale;
    await insertNotification(ctx, {
      userId: match.studentId,
      type: "appointment_proposed",
      title:
        studentLocale === "th" ? "มีนัดเรียนใหม่" : "New class proposal",
      body,
      link: `/student/chat/${args.matchId}`,
    });

    return appointmentId;
  },
});

export const listMine = query({
  args: {},
  returns: v.array(appointmentDoc),
  handler: async (ctx) => {
    const { userId } = await requireRole(ctx, "student");
    const rows = await ctx.db
      .query("appointments")
      .withIndex("by_student", (q) => q.eq("studentId", userId))
      .take(50);
    const items = [];
    for (const row of rows) {
      const tutor = await ctx.db.get("users", row.tutorId);
      items.push({ ...row, tutorName: tutor?.displayName ?? "Tutor" });
    }
    items.sort((a, b) => a.startAt - b.startAt);
    return items;
  },
});

export const respond = mutation({
  args: {
    appointmentId: v.id("appointments"),
    decision: v.union(v.literal("accepted"), v.literal("declined")),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const { userId, user } = await requireUser(ctx);
    const appointment = await ctx.db.get("appointments", args.appointmentId);
    if (appointment === null) {
      throw new Error("Appointment not found");
    }
    if (appointment.studentId !== userId) {
      throw new Error("Only the student can respond");
    }
    if (appointment.status !== "proposed") {
      throw new Error("Appointment is no longer pending");
    }

    if (args.decision === "declined") {
      await ctx.db.patch("appointments", args.appointmentId, {
        status: "declined",
      });
      return null;
    }

    const reminderAt = appointment.startAt - DEMO_REMINDER_OFFSET_MS;
    let reminderJobId = appointment.reminderJobId;
    if (reminderAt > Date.now()) {
      reminderJobId = await ctx.scheduler.runAt(
        reminderAt,
        internal.notifications.sendReminder,
        { appointmentId: args.appointmentId },
      );
      await trackJob(ctx, userId, reminderJobId);
    } else {
      reminderJobId = await ctx.scheduler.runAfter(
        0,
        internal.notifications.sendReminder,
        { appointmentId: args.appointmentId },
      );
      await trackJob(ctx, userId, reminderJobId);
    }

    await ctx.db.patch("appointments", args.appointmentId, {
      status: "accepted",
      reminderJobId,
    });

    const tutor = await ctx.db.get("users", appointment.tutorId);
    const locale = user.locale;
    await insertNotification(ctx, {
      userId,
      type: "appointment_accepted",
      title: locale === "th" ? "นัดเรียนได้รับการยืนยัน" : "Class confirmed",
      body:
        locale === "th"
          ? `คุณได้นัดเรียนกับ ${tutor?.displayName ?? "ติวเตอร์"} แล้ว`
          : `Your class with ${tutor?.displayName ?? "the tutor"} is booked`,
      link: "/student/schedule",
    });
    return null;
  },
});

export const fastForwardReminder = mutation({
  args: {},
  returns: v.number(),
  handler: async (ctx) => {
    const { userId } = await requireRole(ctx, "student");
    const rows = await ctx.db
      .query("appointments")
      .withIndex("by_student", (q) => q.eq("studentId", userId))
      .take(50);
    let count = 0;
    for (const row of rows) {
      if (row.status !== "accepted") continue;
      if (row.reminderJobId) {
        try {
          await ctx.scheduler.cancel(row.reminderJobId);
        } catch {
          // already executed
        }
      }
      await ctx.scheduler.runAfter(0, internal.notifications.sendReminder, {
        appointmentId: row._id,
      });
      count += 1;
    }
    return count;
  },
});

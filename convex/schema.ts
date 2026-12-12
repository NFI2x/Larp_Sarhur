import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export const roleValidator = v.union(v.literal("student"), v.literal("tutor"));
export const localeValidator = v.union(v.literal("th"), v.literal("en"));
export const swipeDirectionValidator = v.union(
  v.literal("left"),
  v.literal("right"),
);
export const matchStatusValidator = v.union(
  v.literal("PENDING"),
  v.literal("ACCEPTED"),
);
export const teachingModeValidator = v.union(
  v.literal("online"),
  v.literal("onsite"),
  v.literal("both"),
);
export const messageTypeValidator = v.union(
  v.literal("text"),
  v.literal("homework_photo"),
  v.literal("appointment_proposal"),
  v.literal("system"),
);
export const appointmentStatusValidator = v.union(
  v.literal("proposed"),
  v.literal("accepted"),
  v.literal("declined"),
  v.literal("cancelled"),
);
export const notificationTypeValidator = v.union(
  v.literal("match"),
  v.literal("appointment_proposed"),
  v.literal("appointment_accepted"),
  v.literal("reminder"),
  v.literal("message"),
);

export default defineSchema(
  {
    users: defineTable({
      role: v.optional(roleValidator),
      isGuest: v.boolean(),
      displayName: v.string(),
      avatarStorageId: v.optional(v.id("_storage")),
      locale: localeValidator,
      interestTags: v.optional(v.array(v.string())),
    }),

    tutorProfiles: defineTable({
      userId: v.id("users"),
      subjects: v.array(v.string()),
      levels: v.array(v.string()),
      pricePerHour: v.number(),
      rating: v.number(),
      bio: v.string(),
      teachingMode: teachingModeValidator,
      isDemoBot: v.boolean(),
      photoUrl: v.optional(v.string()),
      isOnline: v.boolean(),
      acceptsGys: v.optional(v.boolean()),
    })
      .index("by_userId", ["userId"])
      .index("by_isDemoBot", ["isDemoBot"]),

    swipes: defineTable({
      studentId: v.id("users"),
      tutorId: v.id("users"),
      direction: swipeDirectionValidator,
    })
      .index("by_student", ["studentId"])
      .index("by_student_tutor", ["studentId", "tutorId"]),

    matches: defineTable({
      studentId: v.id("users"),
      tutorId: v.id("users"),
      status: matchStatusValidator,
      botGreeted: v.boolean(),
      botReplied: v.boolean(),
      botProposed: v.boolean(),
    })
      .index("by_student", ["studentId"])
      .index("by_tutor", ["tutorId"])
      .index("by_pair", ["studentId", "tutorId"]),

    messages: defineTable({
      matchId: v.id("matches"),
      senderId: v.id("users"),
      type: messageTypeValidator,
      body: v.string(),
      storageId: v.optional(v.id("_storage")),
      appointmentId: v.optional(v.id("appointments")),
      readAt: v.optional(v.number()),
    }).index("by_match", ["matchId"]),

    appointments: defineTable({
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
    })
      .index("by_student", ["studentId"])
      .index("by_tutor", ["tutorId"])
      .index("by_match", ["matchId"]),

    notifications: defineTable({
      userId: v.id("users"),
      type: notificationTypeValidator,
      title: v.string(),
      body: v.string(),
      link: v.string(),
      isRead: v.boolean(),
      readAt: v.optional(v.number()),
    })
      .index("by_user", ["userId"])
      .index("by_user_unread", ["userId", "isRead"]),

    typing: defineTable({
      matchId: v.id("matches"),
      userId: v.id("users"),
      expiresAt: v.number(),
    })
      .index("by_match", ["matchId"])
      .index("by_match_user", ["matchId", "userId"]),

    demoJobs: defineTable({
      userId: v.id("users"),
      jobId: v.id("_scheduled_functions"),
    }).index("by_user", ["userId"]),
  },
  { schemaValidation: true },
);

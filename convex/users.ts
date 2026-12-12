import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { internalMutation, mutation, query } from "./_generated/server";
import { requireUser } from "./lib/auth";
import { STUDENT_TAGS } from "./lib/constants";
import { withoutGys } from "./lib/tags";
import { localeValidator, roleValidator } from "./schema";

export const createUser = internalMutation({
  args: {
    method: v.object({
      name: v.literal("usernamePassword"),
      profile: v.object({}),
    }),
  },
  returns: v.id("users"),
  handler: async (ctx) => {
    return await ctx.db.insert("users", {
      isGuest: false,
      displayName: "",
      locale: "th",
    });
  },
});

export const currentUser = query({
  args: {},
  returns: v.union(
    v.null(),
    v.object({
      _id: v.id("users"),
      _creationTime: v.number(),
      role: v.optional(roleValidator),
      isGuest: v.boolean(),
      displayName: v.string(),
      avatarStorageId: v.optional(v.id("_storage")),
      locale: localeValidator,
      interestTags: v.optional(v.array(v.string())),
    }),
  ),
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return null;
    const user = await ctx.db.get("users", userId);
    if (user === null) return null;
    if (user.interestTags === undefined) return user;
    return { ...user, interestTags: withoutGys(user.interestTags) };
  },
});

export const completeOnboarding = mutation({
  args: {
    role: roleValidator,
    isGuest: v.boolean(),
    locale: localeValidator,
    displayName: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const { userId } = await requireUser(ctx);
    await ctx.db.patch("users", userId, {
      role: args.role,
      isGuest: args.isGuest,
      locale: args.locale,
      displayName:
        args.displayName.trim() ||
        (args.role === "tutor" ? "Tutor" : args.isGuest ? "Guest" : "Student"),
    });
    return null;
  },
});

export const claimRole = mutation({
  args: { role: roleValidator },
  returns: v.null(),
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return null;
    const user = await ctx.db.get("users", userId);
    if (user === null) return null;
    if (user.role !== undefined) return null;
    const displayName =
      user.displayName.trim() ||
      (args.role === "tutor" ? "Tutor" : user.isGuest ? "Guest" : "Student");
    await ctx.db.patch("users", userId, {
      role: args.role,
      displayName,
    });
    return null;
  },
});

export const setInterestTags = mutation({
  args: { tags: v.array(v.string()) },
  returns: v.null(),
  handler: async (ctx, args) => {
    const { userId } = await requireUser(ctx);
    const allowed = new Set<string>(STUDENT_TAGS);
    const tags = withoutGys(
      [...new Set(args.tags)].filter((tag) => allowed.has(tag)),
    );
    await ctx.db.patch("users", userId, { interestTags: tags });
    return null;
  },
});

export const setLocale = mutation({
  args: { locale: localeValidator },
  returns: v.null(),
  handler: async (ctx, args) => {
    const { userId } = await requireUser(ctx);
    await ctx.db.patch("users", userId, { locale: args.locale });
    return null;
  },
});

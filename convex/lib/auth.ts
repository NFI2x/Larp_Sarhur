import { getAuthUserId } from "@convex-dev/auth/server";
import type { Doc, Id } from "../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../_generated/server";

type Ctx = QueryCtx | MutationCtx;

export async function getAuthedUser(ctx: Ctx): Promise<{
  userId: Id<"users">;
  user: Doc<"users">;
} | null> {
  const userId = await getAuthUserId(ctx);
  if (userId === null) return null;
  const user = await ctx.db.get("users", userId);
  if (user === null) return null;
  return { userId, user };
}

export async function requireUser(ctx: Ctx): Promise<{
  userId: Id<"users">;
  user: Doc<"users">;
}> {
  const result = await getAuthedUser(ctx);
  if (result === null) {
    throw new Error("Not authenticated");
  }
  return result;
}

export async function requireRole(
  ctx: Ctx,
  role: "student" | "tutor",
): Promise<{
  userId: Id<"users">;
  user: Doc<"users">;
}> {
  const result = await requireUser(ctx);
  if (result.user.role !== role) {
    throw new Error("Forbidden");
  }
  return result;
}

export async function requireMatchMember(
  ctx: Ctx,
  matchId: Id<"matches">,
): Promise<{
  userId: Id<"users">;
  user: Doc<"users">;
  match: Doc<"matches">;
}> {
  const { userId, user } = await requireUser(ctx);
  const match = await ctx.db.get("matches", matchId);
  if (match === null) {
    throw new Error("Match not found");
  }
  if (match.studentId !== userId && match.tutorId !== userId) {
    throw new Error("Forbidden");
  }
  return { userId, user, match };
}

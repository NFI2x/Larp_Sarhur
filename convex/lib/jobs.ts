import type { Id } from "../_generated/dataModel";
import type { MutationCtx } from "../_generated/server";

export async function trackJob(
  ctx: MutationCtx,
  userId: Id<"users">,
  jobId: Id<"_scheduled_functions">,
): Promise<void> {
  await ctx.db.insert("demoJobs", { userId, jobId });
}

export async function cancelUserJobs(
  ctx: MutationCtx,
  userId: Id<"users">,
): Promise<void> {
  const jobs = await ctx.db
    .query("demoJobs")
    .withIndex("by_user", (q) => q.eq("userId", userId))
    .take(100);
  for (const job of jobs) {
    try {
      await ctx.scheduler.cancel(job.jobId);
    } catch {
      // Already ran or already cancelled.
    }
    await ctx.db.delete("demoJobs", job._id);
  }
}

import { generateText } from "ai";
import { convexGateway } from "@convex-dev/ai-sdk-provider";
import { v } from "convex/values";
import { internal } from "../_generated/api";
import { internalAction } from "../_generated/server";

const FALLBACK_TH =
  "ครูเห็นรูปการบ้านแล้วนะคะ น่าจะติดตรงขั้นคิดหรือสูตรที่ใช้ เดี๋ยวคาบนี้ครูไล่ทีละขั้นให้ค่ะ";
const FALLBACK_EN =
  "I can see your homework photo. We'll walk through the stuck step together in class.";

export const analyze = internalAction({
  args: {
    matchId: v.id("matches"),
    storageId: v.id("_storage"),
    locale: v.union(v.literal("th"), v.literal("en")),
    subject: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const blob = await ctx.storage.get(args.storageId);
    let body =
      args.locale === "th" ? FALLBACK_TH : FALLBACK_EN;
    if (blob !== null) {
      try {
        const bytes = new Uint8Array(await blob.arrayBuffer());
        const mediaType = blob.type || "image/jpeg";
        const prompt =
          args.locale === "th"
            ? `คุณคือครูติวเตอร์วิชา${args.subject} ดูรูปการบ้านนี้ ตอบภาษาไทย 4–6 ประโยคสั้นๆ: 1) โจทย์เกี่ยวกับอะไร 2) นักเรียนน่าจะติดตรงไหน 3) คาบนี้จะช่วยยังไง ห้ามเฉลยครบทั้งข้อ น้ำเสียงอบอุ่น`
            : `You are a ${args.subject} tutor. Look at this homework photo. Reply in English in 4–6 short sentences: 1) what the problem is 2) where the student is likely stuck 3) how you'll help in class. Do not fully solve it. Be warm.`;
        const result = await generateText({
          model: convexGateway("x-ai/grok-4.6"),
          messages: [
            {
              role: "user",
              content: [
                { type: "text", text: prompt },
                { type: "image", image: bytes, mediaType },
              ],
            },
          ],
        });
        const text = result.text.trim();
        if (text.length > 0) body = text;
      } catch (error) {
        console.error("homework analyze failed", error);
      }
    }
    await ctx.runMutation(internal.demo.tutorBot.saveHomeworkReply, {
      matchId: args.matchId,
      body,
    });
    return null;
  },
});

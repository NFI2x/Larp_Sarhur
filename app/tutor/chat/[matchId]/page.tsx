"use client";

import { use } from "react";
import { ChatThread } from "@/components/chat/ChatThread";
import type { Id } from "@/convex/_generated/dataModel";

export default function TutorChatPage({
  params,
}: {
  params: Promise<{ matchId: string }>;
}) {
  const { matchId } = use(params);
  return (
    <ChatThread
      matchId={matchId as Id<"matches">}
      backHref="/tutor/matches"
      allowHomework={false}
      allowPropose
    />
  );
}

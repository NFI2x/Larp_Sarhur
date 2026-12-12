"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useMutation, usePaginatedQuery, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { ProposalCard } from "@/components/chat/ProposalCard";
import { formatTime } from "@/lib/dates";
import { useI18n } from "@/lib/i18n";

export default function ChatPage({
  params,
}: {
  params: Promise<{ matchId: string }>;
}) {
  const { matchId } = use(params);
  const id = matchId as Id<"matches">;
  const { t, locale } = useI18n();
  const match = useQuery(api.matches.get, { matchId: id });
  const typing = useQuery(api.messages.typingIndicator, { matchId: id });
  const { results, status, loadMore } = usePaginatedQuery(
    api.messages.list,
    { matchId: id },
    { initialNumItems: 30 },
  );
  const send = useMutation(api.messages.send);
  const markRead = useMutation(api.messages.markRead);
  const setTyping = useMutation(api.messages.setTyping);
  const [text, setText] = useState("");

  useEffect(() => {
    void markRead({ matchId: id });
  }, [id, markRead, results.length]);

  const chronological = [...results].reverse();

  async function onSend(e: React.FormEvent) {
    e.preventDefault();
    const body = text.trim();
    if (!body) return;
    setText("");
    await send({ matchId: id, body });
    await setTyping({ matchId: id, typing: false });
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="flex items-center gap-3 border-b border-rose-100 bg-white px-3 py-3">
        <Link href="/student/matches" className="text-sm text-zinc-500">
          {t.back}
        </Link>
        <div className="min-w-0">
          <p className="truncate font-semibold">{match?.displayName ?? "…"}</p>
          {typing ? (
            <p className="text-xs text-[var(--rose)]">{t.typing}</p>
          ) : null}
        </div>
      </header>
      <div className="flex-1 space-y-3 overflow-y-auto px-3 py-4">
        {status === "CanLoadMore" ? (
          <button
            type="button"
            className="mx-auto block text-xs text-zinc-400"
            onClick={() => loadMore(20)}
          >
            ↑
          </button>
        ) : null}
        {chronological.map((m) => (
          <div
            key={m._id}
            className={`flex ${m.mine ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${
                m.mine
                  ? "bg-[var(--rose)] text-white"
                  : "bg-white text-zinc-900"
              }`}
            >
              {m.type === "appointment_proposal" && m.appointmentId ? (
                <ProposalCard appointmentId={m.appointmentId} />
              ) : (
                <p>{m.body}</p>
              )}
              <p
                className={`mt-1 text-[10px] ${
                  m.mine ? "text-white/70" : "text-zinc-400"
                }`}
              >
                {formatTime(locale, m._creationTime)}
                {m.readAt ? " · ✓✓" : ""}
              </p>
            </div>
          </div>
        ))}
      </div>
      <form
        onSubmit={(e) => void onSend(e)}
        className="flex gap-2 border-t border-rose-100 bg-white p-3"
      >
        <input
          aria-label={t.typeMessage}
          className="flex-1 rounded-full bg-[var(--cream)] px-4 py-3"
          placeholder={t.typeMessage}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            void setTyping({ matchId: id, typing: e.target.value.length > 0 });
          }}
        />
        <button
          type="submit"
          className="rounded-full bg-[var(--rose)] px-4 py-3 font-semibold text-white"
        >
          {t.send}
        </button>
      </form>
    </div>
  );
}

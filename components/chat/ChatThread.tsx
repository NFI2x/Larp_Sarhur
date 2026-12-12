"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useMutation, usePaginatedQuery, useQuery } from "convex/react";
import { Camera } from "lucide-react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { ProposalCard } from "@/components/chat/ProposalCard";
import { formatTime } from "@/lib/dates";
import { useI18n } from "@/lib/i18n";

export function ChatThread({
  matchId,
  backHref,
  allowHomework,
}: {
  matchId: Id<"matches">;
  backHref: string;
  allowHomework: boolean;
}) {
  const { t, locale } = useI18n();
  const match = useQuery(api.matches.get, { matchId });
  const typing = useQuery(api.messages.typingIndicator, { matchId });
  const { results, status, loadMore } = usePaginatedQuery(
    api.messages.list,
    { matchId },
    { initialNumItems: 30 },
  );
  const send = useMutation(api.messages.send);
  const sendHomework = useMutation(api.messages.sendHomework);
  const generateUploadUrl = useMutation(api.messages.generateUploadUrl);
  const markRead = useMutation(api.messages.markRead);
  const setTyping = useMutation(api.messages.setTyping);
  const [text, setText] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const photoInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    void markRead({ matchId });
  }, [matchId, markRead, results.length]);

  const chronological = [...results].reverse();
  const canChat = match?.status === "ACCEPTED";

  async function onSend(e: React.FormEvent) {
    e.preventDefault();
    const body = text.trim();
    if (!body || !canChat) return;
    setText("");
    await send({ matchId, body });
    await setTyping({ matchId, typing: false });
  }

  async function onPickPhoto(file: File) {
    setError(null);
    if (file.size > 4 * 1024 * 1024) {
      setError(t.photoTooLarge);
      return;
    }
    setUploading(true);
    try {
      const postUrl = await generateUploadUrl();
      const result = await fetch(postUrl, {
        method: "POST",
        headers: { "Content-Type": file.type || "image/jpeg" },
        body: file,
      });
      if (!result.ok) {
        throw new Error("upload failed");
      }
      const { storageId } = (await result.json()) as {
        storageId: Id<"_storage">;
      };
      await sendHomework({ matchId, storageId });
    } catch {
      setError(t.errorGeneric);
    } finally {
      setUploading(false);
      if (photoInput.current) photoInput.current.value = "";
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="flex items-center gap-3 border-b border-rose-100 bg-white px-3 py-3">
        <Link href={backHref} className="text-sm text-zinc-500">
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
              ) : m.type === "homework_photo" ? (
                <div>
                  {m.imageUrl ? (
                    <img
                      src={m.imageUrl}
                      alt={m.body}
                      className="mb-1 max-h-56 w-full rounded-xl object-cover"
                    />
                  ) : (
                    <p>{m.body}</p>
                  )}
                </div>
              ) : (
                <p className="whitespace-pre-wrap">{m.body}</p>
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
      {error ? <p className="px-3 text-xs text-red-500">{error}</p> : null}
      <form
        onSubmit={(e) => void onSend(e)}
        className="flex gap-2 border-t border-rose-100 bg-white p-3"
      >
        {allowHomework ? (
          <>
            <input
              ref={photoInput}
              type="file"
              accept="image/*"
              capture="environment"
              className="sr-only"
              aria-label={t.sendPhoto}
              disabled={uploading || !canChat}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void onPickPhoto(file);
              }}
            />
            <button
              type="button"
              className="rounded-full bg-[var(--cream)] p-3 text-[var(--rose)] disabled:opacity-50"
              aria-label={t.sendPhoto}
              disabled={uploading || !canChat}
              onClick={() => photoInput.current?.click()}
            >
              <Camera className="h-5 w-5" />
            </button>
          </>
        ) : null}
        <input
          aria-label={t.typeMessage}
          className="flex-1 rounded-full bg-[var(--cream)] px-4 py-3"
          placeholder={uploading ? t.sendingPhoto : t.typeMessage}
          value={text}
          disabled={uploading || !canChat}
          onChange={(e) => {
            setText(e.target.value);
            void setTyping({ matchId, typing: e.target.value.length > 0 });
          }}
        />
        <button
          type="submit"
          className="rounded-full bg-[var(--rose)] px-4 py-3 font-semibold text-white disabled:opacity-50"
          disabled={uploading || !canChat}
        >
          {t.send}
        </button>
      </form>
    </div>
  );
}

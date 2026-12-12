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
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    void markRead({ matchId });
  }, [matchId, markRead, results.length]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [results.length]);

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
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      <header className="shrink-0 border-b border-rose-100 bg-white/95 px-4 py-3 backdrop-blur sm:px-6">
        <div className="mx-auto flex w-full max-w-3xl items-center gap-3">
          <Link
            href={backHref}
            className="rounded-full px-2.5 py-1 text-sm font-medium text-zinc-500 transition hover:bg-rose-50 hover:text-[var(--ink)]"
          >
            {t.back}
          </Link>
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold sm:text-lg">
              {match?.displayName ?? "…"}
            </p>
            {typing ? (
              <p className="text-xs text-[var(--rose)]">{t.typing}</p>
            ) : match && !canChat ? (
              <p className="text-xs text-zinc-500">{t.waitingTutor}</p>
            ) : null}
          </div>
        </div>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-4 sm:px-6">
        <div className="mx-auto flex w-full max-w-3xl flex-col space-y-3">
          {status === "CanLoadMore" ? (
            <button
              type="button"
              className="mx-auto block rounded-full bg-white px-3 py-1 text-xs text-zinc-500 shadow-xs transition hover:bg-rose-50"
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
                className={`max-w-[85%] break-words rounded-2xl px-3.5 py-2.5 text-sm shadow-xs sm:max-w-[75%] lg:max-w-[65%] ${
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
                      <a
                        href={m.imageUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="block"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={m.imageUrl}
                          alt={m.body}
                          className="mb-1 max-h-64 w-full rounded-xl object-cover sm:max-h-72"
                        />
                      </a>
                    ) : (
                      <p>{m.body}</p>
                    )}
                  </div>
                ) : (
                  <p className="whitespace-pre-wrap">{m.body}</p>
                )}
                <p
                  className={`mt-1 text-[10px] ${
                    m.mine ? "text-white/75" : "text-zinc-400"
                  }`}
                >
                  {formatTime(locale, m._creationTime)}
                  {m.readAt ? " · ✓✓" : ""}
                </p>
              </div>
            </div>
          ))}
          <div ref={endRef} />
        </div>
      </div>
      {error ? (
        <div className="shrink-0 bg-white/95 px-4 pt-2 sm:px-6">
          <p className="mx-auto max-w-3xl text-xs text-red-600">{error}</p>
        </div>
      ) : null}
      <form
        onSubmit={(e) => void onSend(e)}
        className="shrink-0 border-t border-rose-100 bg-white/95 p-3 backdrop-blur sm:px-6 sm:py-4"
      >
        <div className="mx-auto flex w-full max-w-3xl items-center gap-2 sm:gap-3">
          {allowHomework ? (
            <>
              <input
                ref={photoInput}
                type="file"
                accept="image/*"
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
                className="shrink-0 rounded-full bg-[var(--cream)] p-3 text-[var(--rose)] transition hover:bg-rose-100/70 disabled:opacity-50"
                aria-label={t.sendPhoto}
                title={t.sendPhoto}
                disabled={uploading || !canChat}
                onClick={() => photoInput.current?.click()}
              >
                <Camera className="h-5 w-5" />
              </button>
            </>
          ) : null}
          <input
            aria-label={t.typeMessage}
            className="min-w-0 flex-1 rounded-full bg-[var(--cream)] px-4 py-3 text-sm sm:text-base disabled:opacity-60"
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
            className="shrink-0 rounded-full bg-[var(--rose)] px-5 py-3 text-sm font-semibold text-white transition hover:opacity-95 disabled:opacity-50 sm:px-6"
            disabled={uploading || !canChat}
          >
            {t.send}
          </button>
        </div>
      </form>
    </div>
  );
}

# Tiwder

Mobile-first demo: swipe tutors like Tinder, then chat, book a class, and get a reminder. The UI is Next.js. Persistence, auth, realtime, and the tutor bot all live on Convex.

## Overview

Students pick a language, continue as a **guest** (a real Convex Auth session with `isGuest: true`), swipe a stack of seeded tutors, and match with **Kru Ploy**. A scheduled function accepts the match ~1.5s later. Chat, appointment proposals, and reminders are live documents the client `useQuery`s.

Tutor routes (`/tutor/*`) are placeholders. Demo tutors are seeded rows whose replies come from `convex/demo/tutorBot.ts`, and **only** when `tutorProfiles.isDemoBot` is true.

> Convex Auth **v2** has no public Anonymous provider yet (`setupAnonymous` is still `@internal`). Guest mode creates a username/password session with a generated username and sets `isGuest: true`. Password sign-up is live; Google OAuth is a disabled placeholder.

## Architecture

```
┌──────────────┐  mutations / useQuery   ┌──────────────────────────┐
│ Next.js app  │ ←─────────────────────→ │ Convex deployment        │
│ App Router   │   websocket + HTTP      │ schema, queries,         │
│ Convex Auth  │                         │ mutations, scheduler,    │
│ SSR cookies  │                         │ file storage (homework)  │
└──────────────┘                         │ demo bot (internal only) │
                                         └──────────────────────────┘
```

1. Sign-in mutations go through `/auth/signin` so the refresh token stays in an httpOnly cookie.
2. After that, the browser Convex client subscribes to queries (tutors, matches, messages, notifications).
3. Swiping right writes a `PENDING` match and `ctx.scheduler.runAfter(1500, internal.demo.tutorBot.acceptMatch)`.
4. The bot flips the match to `ACCEPTED`, greets, replies to the first student message, then sends an `appointment_proposal`.
5. A homework photo uploads to Convex storage; `internal.demo.homework.analyze` sends the image to Grok via the Convex AI Gateway and writes a tutor reply.
6. Accepting a proposal writes `accepted`, inserts a notification, and schedules `internal.notifications.sendReminder` at `startAt - 30s`.

## Schema

| Table | Role |
| --- | --- |
| `users` | Auth user + `role`, `isGuest`, `displayName`, `locale` |
| `tutorProfiles` | Subjects, price, bio, `isDemoBot` — index `by_userId`, `by_isDemoBot` |
| `swipes` | Left/right — `by_student`, `by_student_tutor` |
| `matches` | `PENDING` / `ACCEPTED` — `by_student`, `by_tutor`, `by_pair` |
| `messages` | text / homework_photo / appointment_proposal / system — `by_match` (paginated); photos store `Id<'_storage'>` |
| `appointments` | proposed → accepted/declined — `by_student`, `by_match` |
| `notifications` | In-app + unread badge — `by_user`, `by_user_unread` |
| `typing` | Short-lived typing docs — `by_match` |
| `demoJobs` | Scheduled function ids so **Reset demo** can cancel them |

Every public query/mutation uses `getAuthUserId` and checks the caller owns the row. Bot, seed, and reminders are `internalMutation`s.

## Auth flow

1. `/welcome` — TH/EN (also stored in `localStorage` via Zustand).
2. `/role` — Student or Tutor (tutor UI is a stub).
3. `/student-auth` — **Continue as Guest** or **Sign up**.
4. Guest: `signUpWithUsernamePassword` with a random username, then `users.completeOnboarding({ isGuest: true, role: "student", locale })`.
5. Sign up: same onboarding with `isGuest: false`.
6. Upgrading guest → full account is **not** implemented (see Next steps).

## Demo bot + scheduler

| Delay | Function | What it does |
| --- | --- | --- |
| 1.5s after right swipe | `internal.demo.tutorBot.acceptMatch` | `PENDING` → `ACCEPTED` if `isDemoBot` |
| +0.4s | `sendGreeting` | First tutor message |
| 1.2s after first student text | `replyTo` | Canned reply |
| 0.4s after homework photo | `internal.demo.homework.analyze` | Grok looks at the image, then a tutor reply |
| 5s after first student text, or 2.5s after homework reply | `sendProposal` | Appointment card (class in ~60s) |
| `startAt - 30s` | `internal.notifications.sendReminder` | “starts soon” |

Job ids are stored on `demoJobs` (and `appointments.reminderJobId`). **Reset demo** cancels them. **Fast-forward** cancels the reminder and runs it immediately.

## Run locally

```sh
npm install
npx convex dev          # writes .env.local (CONVEX_DEPLOYMENT, NEXT_PUBLIC_CONVEX_URL)
npx convex run seed:run # 8 demo tutors including Kru Ploy (Math)
npm run dev             # Next.js at http://localhost:3000
```

Keep `npx convex dev` running in a second terminal.

### Demo script (live)

1. Language → Student → Continue as Guest.
2. Swipe the stack (Math, English, Physics, Programming, …).
3. Heart / swipe right on **Kru Ploy (Math)** → wait ~1.5s → **It's a Match!** → chat.
4. Read the greeting. Send a **homework photo** (camera button) → Grok reads it → ~2.5s later a proposal card. Text still gets the canned reply.
5. **Accept** → toast + bell badge → `/student/schedule`.
6. Wait ~30s (or Settings → Fast-forward) for “Your class with Kru Ploy starts soon”.
7. Settings → Reset demo to wipe this user’s swipes/matches/messages/appointments/notifications.

## Deploy

1. Convex production: `npx convex deploy` (confirm the prod deployment first).
2. Vercel: import the repo, set `NEXT_PUBLIC_CONVEX_URL` to the **prod** Convex URL.
3. Convex Auth v2 mints keys on the deployment; you do not set `JWT_PRIVATE_KEY`.
4. If you later add OAuth, set provider secrets with `npx convex env set --prod …` and add the Vercel origin to the method’s allowed origins.

## Next steps

- Real **Tutor UI** (accept students, propose times).
- **Guest → account upgrade** (link the anonymous-style user to username/OAuth).
- **Web Push / FCM** (in-app + Notification API only today).
- Moderation / report a tutor.
- Rate limiting (`@convex-dev/rate-limiter`) on swipe and send.

## Stack

Next.js 16 (App Router) · TypeScript strict · Convex 1.51 · Convex Auth 2.1 (username/password) · Tailwind 4 · Framer Motion · Zustand (locale only)

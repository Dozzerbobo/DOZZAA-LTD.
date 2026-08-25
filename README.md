# DOZZAA Platform — Real Backend Scaffold

This replaces the HTML/PWA prototype's fake `localStorage` database with a real,
deployable backend: Postgres database, real authentication, real AI ad-copy
generation (Claude API), and real Paystack billing.

Verified in this scaffold: `npm install` succeeds, `npm audit` reports **0
vulnerabilities**, `tsc --noEmit` reports **0 type errors**, and `next build`
compiles and type-checks successfully (Turbopack, Next 16). The build's only
failure point is Prisma's engine binary download, which is blocked by this
sandbox's network allowlist — it resolves automatically on your own machine,
CI, or Vercel.

---

## 1. What's already built here

| Piece | File | Status |
|---|---|---|
| Database schema | `prisma/schema.prisma` | Ready — models every entity the prototype faked |
| Signup (page + API) | `app/signup/page.tsx`, `app/api/auth/signup/route.ts` | Ready |
| Login (page + API) | `app/login/page.tsx`, `app/api/auth/[...nextauth]/route.ts` | Ready |
| Dashboard | `app/dashboard/page.tsx` | Ready — pulls real campaigns from the DB, no seed data |
| Campaigns (list + create) | `app/campaigns/page.tsx`, `app/api/campaigns/route.ts` | Ready |
| AI Creative Tools (3 variants, seasonal-aware) | `app/ai-tools/page.tsx`, `app/api/ai/generate-copy/route.ts` | Ready — calls Claude API |
| Settings → Billing (real Paystack checkout) | `app/settings/page.tsx`, `app/api/billing/initialize/route.ts`, `.../webhook/route.ts` | Ready |
| Shared shell (sidebar/topbar/mobile nav) | `components/AppShell.tsx` | Ready — uses your real logo (`public/logo.png`) |
| Route protection | `proxy.ts` | Ready — redirects unauthenticated visitors to `/login` |
| Analytics, Budget Optimizer, Social Feed, Geo Targeting pages | — | **Not yet ported** — `design-reference/prototype.html` has the full design/logic reference for each |
| Meta/Google/TikTok/X ad account connections | — | Not started — needs each platform's API approval first (see step 4) |
| WhatsApp report sending | — | Not started — needs Twilio or Meta Cloud API (see step 5) |

---

## 2. Local setup

```bash
npm install
cp .env.example .env.local   # fill in the keys — see section 6
npx prisma migrate dev --name init
npm run dev
```

Your brand logo is already in place at `public/logo.png` and wired into the
sidebar, login, signup, and browser favicon. Route protection lives in
`proxy.ts` (Next 16 renamed the old `middleware.ts` convention).

---

## 3. The AI tools you'll actually use to finish this

You don't need to hire a dev team. Here's the real toolkit and what each one is *for*:

**Building the app (writing/extending code)**
- **Claude Code** — the primary tool for this project. Point it at this folder and ask it to build the frontend pages, wire up the OAuth flows, or extend the schema. It can run commands, install packages, and iterate the way I just did above.
- **Cursor** (alternative/supplement to Claude Code) — an AI-native code editor if you want a visual IDE instead of a terminal-first workflow.

**Hosting & infrastructure (no DevOps hire needed)**
- **Vercel** — deploys this Next.js app directly from GitHub, free tier is enough to start. Built-in preview URLs for testing before going live.
- **Supabase** — hosted Postgres database (this schema is written for it) + built-in file storage if you need it later. Has a generous free tier.

**AI features inside the product itself**
- **Anthropic API (Claude)** — already wired into `generate-copy/route.ts` for real ad copy generation, replacing the hardcoded templates.

**Payments**
- **Paystack** — already wired in. Their dashboard (dashboard.paystack.com) is where you'll get your live secret/public keys and register the webhook URL.

**Messaging**
- **Twilio WhatsApp API** — easiest path to real WhatsApp report sending (used in `.env.example` as the default). Meta's own WhatsApp Cloud API is a free alternative but has a heavier setup process.

**Design help (optional, for polishing the rebuilt frontend)**
- **v0 by Vercel** — generates React/Tailwind UI from text prompts if you want a second design pass beyond what Claude Code produces.

**What's NOT an AI tool but is still required**
- **Meta Business Manager / developers.facebook.com** — Marketing API access (human-reviewed approval)
- **Google Cloud Console + Google Ads API Center** — Ads API developer token (human-reviewed approval)
- **TikTok for Business Marketing API portal**
- **X (Twitter) Developer Portal**
- **CAC (Corporate Affairs Commission, Nigeria)** — finish incorporating "Dozzaa Ltd"

---

## 4. Ad platform API approvals — start these NOW (longest lead time)

These are human review processes; no AI tool can skip them. Apply in parallel
while Claude Code builds the frontend:

1. **Meta**: developers.facebook.com → create an app → apply for the Marketing
   API product → complete App Review with use-case screenshots (this PWA's
   screenshots are useful here) and your Privacy Policy URL.
2. **Google Ads API**: apply for a developer token at
   ads.google.com/api-center — expect a basic-access token first
   (rate-limited), then apply for standard access once you have real usage.
3. **TikTok Marketing API**: business.tiktok.com — apply as a "Marketing
   Partner" or via direct advertiser API access.
4. **X Ads API**: developer.x.com — apply for Ads API access under your
   developer account.

Realistic path: launch with **Meta only** first (fastest approval), add the
others as they clear review.

---

## 5. Legal & compliance (needed before real users connect real ad accounts / pay you)

- Terms of Service + Privacy Policy — required by Meta/Google's App Review and
  by Nigerian NDPR (Nigeria Data Protection Regulation). Claude can draft a
  first pass; have a lawyer review before publishing.
- Finish CAC incorporation of "Dozzaa Ltd" (you've already reserved the name).
- NDPR compliance basics: a documented data-processing policy, since you'll
  store customer payment and ad-account data.

---

## 6. Environment variables you'll need (see `.env.example`)

Get these from:
- `DATABASE_URL` → Supabase project settings → Database
- `NEXTAUTH_SECRET` → `openssl rand -base64 32`
- `ANTHROPIC_API_KEY` → console.anthropic.com
- `PAYSTACK_SECRET_KEY` / `PAYSTACK_PUBLIC_KEY` → dashboard.paystack.com
- `META_APP_ID` / `META_APP_SECRET` → developers.facebook.com (after approval)
- `GOOGLE_ADS_DEVELOPER_TOKEN` → ads.google.com/api-center (after approval)
- `TWILIO_*` → console.twilio.com

---

## 7. Suggested build order

1. `npm install` + Supabase project + `npx prisma migrate dev` (get the DB live)
2. Deploy to Vercel — confirms signup/login/dashboard/campaigns/AI tools/billing work end-to-end
3. Use Claude Code to port the remaining pages (Analytics, Budget Optimizer,
   Social Feed & Boost, Geo Targeting) from `design-reference/prototype.html`
   into the same `app/<route>/page.tsx` pattern used by the pages already built
4. Wire Paystack fully — test in Paystack's test mode before going live
5. Submit Meta/Google/TikTok/X API applications (parallel, start early)
6. Add WhatsApp sending via Twilio once report content is finalized
7. Soft-launch with Meta-only integration once Meta approval clears

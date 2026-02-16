# Amethyst Munchkin (AI Custom Card Service)

End-to-end service: users create custom greeting cards with AI-generated imagery (uploaded photos, AI scenes, or hybrid), then prints and mails physical cards worldwide. Cultural intelligence for diaspora markets (Diwali, Eid, Lunar New Year).

> **Status**: Pre-implementation planning phase. Docs are complete in `docs/`, no source code yet.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14+ (App Router), React 18+, TypeScript, Tailwind CSS |
| Backend | Node.js + Express, TypeScript |
| Database | PostgreSQL + Prisma ORM |
| AI Generation | OpenAI GPT Image API (gpt-image-1-mini for dev, gpt-image-1.5 for premium) |
| Image Upload/CDN | Cloudinary (direct client upload, never through our server) |
| Print & Mail | Lob API (distributed print network, address verification) |
| Payments | Stripe (Checkout Sessions, webhooks) |
| Auth | NextAuth.js / Clerk (JWT Bearer tokens) |
| Hosting | Vercel (frontend) + AWS Lambda (backend) |
| Queue | AWS SQS (async card generation pipeline) |
| Monorepo | Turborepo |

## Monorepo Structure

```
ai-card-service/
├── apps/
│   ├── web/                    # Next.js frontend (Vercel)
│   │   ├── app/
│   │   │   ├── (auth)/         # Auth pages
│   │   │   ├── (dashboard)/    # User dashboard
│   │   │   ├── (marketing)/    # Landing, pricing, how-it-works
│   │   │   └── create/         # Card creation wizard (6 steps)
│   │   ├── components/
│   │   │   ├── upload/         # Cloudinary upload widget
│   │   │   ├── editor/         # Card editor UI
│   │   │   └── checkout/       # Stripe checkout
│   │   └── lib/
│   │       ├── cloudinary.ts   # Cloudinary client config
│   │       └── api.ts          # Backend API client
│   │
│   └── api/                    # Node.js backend (Lambda)
│       ├── src/
│       │   ├── routes/         # cards.ts, users.ts, webhooks.ts
│       │   ├── services/       # cloudinary.ts, openai.ts, lob.ts, stripe.ts
│       │   ├── workers/        # cardGenerator.ts, printSubmitter.ts, cleanup.ts
│       │   ├── models/         # user.ts, card.ts, order.ts, address.ts
│       │   └── utils/          # prompts.ts, pdfGenerator.ts
│       ├── prisma/
│       │   └── schema.prisma
│       └── serverless.yml      # AWS Lambda config
│
├── packages/
│   └── shared/                 # Shared types & constants
├── docs/                       # 10 documentation files (see below)
├── package.json                # Monorepo root
└── turbo.json                  # Turborepo config
```

## Architecture Principles

1. **Privacy by Design** — User photos never touch our servers; Cloudinary handles upload/storage directly from client
2. **Serverless First** — AWS Lambda + SQS for cost-effective, scalable processing
3. **SaaS Delegation** — Offload compliance-heavy operations to certified providers (Cloudinary, OpenAI, Lob)
4. **Ephemeral Data** — Auto-delete uploaded photos within 48 hours of card generation
5. **Async Pipeline** — Card generation (10-30s) handled via SQS, not synchronous API calls

## API Design

- **Base URL**: `http://localhost:3001/api` (dev), `https://api.your-domain.com/api` (prod)
- **Auth**: JWT Bearer tokens via `Authorization: Bearer <token>`
- **Response format**: `{ success: true, data: {...} }` or `{ success: false, error: { code, message, status } }`
- **Pagination**: `{ items: [...], pagination: { page, limit, total, totalPages } }`

### Key Endpoint Groups
- `/auth/*` — signup, login, refresh, forgot/reset password
- `/upload/signature` — Cloudinary signed upload credentials
- `/cards/*` — CRUD, generate, regenerate (max 3), approve
- `/orders/*` — create from approved card, list, track, cancel
- `/addresses/*` — address book CRUD, Lob verification
- `/users/me` — profile, data export (GDPR), consent, account deletion
- `/webhooks/stripe` and `/webhooks/lob` — payment and tracking events

### Rate Limits
- `/auth/*`: 10/min
- `/cards/*/generate`: 5/hour/user
- `/upload/signature`: 20/hour/user
- All other: 100/min/user

## Database (Prisma + PostgreSQL)

### Key Models
- **User** — email, auth provider, plan (FREE/STANDARD/PREMIUM), GDPR consent fields, soft delete
- **Card** — occasion (20 enums), style (8 enums), status (DRAFT → GENERATING → PREVIEW_READY → APPROVED), AI metadata, Cloudinary public_ids only (never raw photos)
- **Order** — links card + address, pricing breakdown, Stripe payment intent, Lob postcard ID, full status machine with history audit trail
- **Address** — Lob-verified, encrypted at application level
- **ImportantDate** — Phase 2 subscription feature

### Commands
```bash
npx prisma migrate dev --name <name>   # Create + apply migration
npx prisma migrate deploy              # Apply to production
npx prisma generate                    # Regenerate client after schema changes
npx prisma studio                      # Visual DB browser
npx prisma migrate reset               # Reset DB (drops all data)
npx prisma db seed                     # Seed dev data
```

## Lambda Functions

| Function | Trigger | Purpose | Timeout |
|---|---|---|---|
| `api-handler` | API Gateway | REST API | 30s |
| `card-worker` | SQS | AI generation + print pipeline | 120s |
| `webhook-handler` | API Gateway | Stripe + Lob webhooks | 15s |
| `cleanup-worker` | CloudWatch Scheduled | Delete expired Cloudinary assets | 60s |

### SQS Queues
- `card-generation-queue` — AI image generation jobs (180s visibility)
- `print-submission-queue` — Lob print submissions (60s visibility)
- `card-generation-dlq` — Dead letter queue for failures

## Development Setup

### Prerequisites
- Node.js 18+, npm 9+, git
- Docker (for local PostgreSQL)

### Quick Start
```bash
# 1. Create monorepo
npx create-turbo@latest ai-card-service
cd ai-card-service

# 2. Frontend
npx create-next-app@latest apps/web --typescript --tailwind --app --src-dir

# 3. Backend
mkdir -p apps/api/src/{routes,services,workers,models,utils}
cd apps/api
npm init -y
npm install express cors helmet dotenv prisma @prisma/client
npm install cloudinary openai stripe
npm install -D typescript @types/express @types/node ts-node nodemon
npx tsc --init
cd ../..

# 4. Database
docker run --name cardservice-db -e POSTGRES_PASSWORD=devpass \
  -e POSTGRES_DB=cardservice -p 5432:5432 -d postgres:16

# 5. Prisma setup
cd apps/api
npx prisma init
npx prisma migrate dev --name init
npx prisma generate
```

### Run Development
```bash
# Terminal 1: Backend
cd apps/api && npm run dev     # nodemon + ts-node

# Terminal 2: Frontend
cd apps/web && npm run dev     # Next.js dev server

# Terminal 3 (optional): Database viewer
npx prisma studio
```

### Environment Variables

**`apps/api/.env`**
```
DATABASE_URL=postgresql://postgres:devpass@localhost:5432/cardservice
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
OPENAI_API_KEY=sk-...
OPENAI_IMAGE_MODEL=gpt-image-1-mini
LOB_API_KEY=test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
APP_URL=http://localhost:3000
NODE_ENV=development
```

**`apps/web/.env.local`**
```
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=
NEXT_PUBLIC_API_URL=http://localhost:3001/api
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
```

## External Services (All Free for Dev)

| Service | Free Tier | Setup |
|---|---|---|
| **Cloudinary** | 25 credits/month forever, no CC | cloudinary.com/users/register_free |
| **OpenAI** | $5 minimum deposit (~250-1000 test images) | platform.openai.com/signup |
| **Lob** | Unlimited test mode, no CC | dashboard.lob.com/register |
| **Stripe** | Unlimited test mode, no CC | dashboard.stripe.com/register |
| **PostgreSQL** | Local Docker or Neon/Supabase free tier | See docs/10 |

## Testing

- **Unit tests**: Jest + ts-jest — prompt construction, PDF generation, address validation, mock all external APIs
- **Integration tests**: Supertest — API endpoints, webhook handlers, order state transitions
- **E2E**: Manual checklist for MVP (upload → generate → checkout → Lob submission → webhooks)

```bash
npm install -D jest @types/jest ts-jest supertest @types/supertest
```

## Privacy & Compliance

- **GDPR**: Data controller role; Cloudinary/OpenAI/Lob/Stripe as data processors; DPAs required
- **Photos**: Never stored on our servers (only Cloudinary public_ids); auto-deleted after 48 hours
- **Biometric data**: Requires explicit GDPR Article 9 consent for facial processing
- **User rights**: Data export (`GET /users/me/data-export`), account deletion (`DELETE /users/me`), consent management
- **Addresses**: Encrypted at application level in database
- **CCPA**: "Do Not Sell" link required

## Documentation Index

| File | Contents |
|---|---|
| `docs/01-PROJECT-OVERVIEW.md` | Business context, competition, unit economics |
| `docs/02-ARCHITECTURE.md` | System architecture, data flow, AWS infra, folder structure |
| `docs/03-CLOUDINARY-INTEGRATION.md` | Upload, transform, cleanup — with code |
| `docs/04-OPENAI-IMAGE-GENERATION.md` | GPT Image API, prompt engineering — with code |
| `docs/05-LOB-PRINT-MAIL.md` | Print fulfillment, address verification — with code |
| `docs/06-PRIVACY-COMPLIANCE.md` | GDPR, CCPA, DPA, data retention, DPIA |
| `docs/07-DATABASE-SCHEMA.md` | Full Prisma schema, enums, indexes |
| `docs/08-API-DESIGN.md` | REST endpoints, auth, error codes, rate limits |
| `docs/09-FRONTEND-GUIDE.md` | Next.js pages, card creation wizard, components |
| `docs/10-DEVELOPMENT-SETUP.md` | Setup commands, free tiers, testing, production checklist |
| `docs/11-COMPONENT-LIBRARY.md` | Component library with props, usage, design tokens |

## Conventions

- TypeScript everywhere (frontend and backend)
- Conventional commits for all git messages
- JSDoc for every method/class/interface/variable before committing
- Update documentation with any changes before moving to next task
- Always share errors before changing direction
- Use `awslocal` for LocalStack AWS resources on local machine

---

## Current Phase: MVP v0.0.1

### Active File Structure
```
amethyst-munchkin/
├── src/
│   ├── app/
│   │   ├── layout.tsx                          # Root layout with ThemeProvider + Header/Footer
│   │   ├── page.tsx                            # Full product homepage
│   │   ├── globals.css                         # Amethyst + Warm Gold theme system
│   │   ├── api/
│   │   │   ├── auth/[...nextauth]/route.ts     # Auth handler
│   │   │   ├── generate/route.ts               # Generation (auth + guest rate-limited)
│   │   │   ├── moderate/route.ts               # Text moderation
│   │   │   └── moderate-image/route.ts         # Image moderation
│   │   ├── create/page.tsx                     # Public card creation (guest try-out)
│   │   ├── (auth)/login/page.tsx               # Login page
│   │   ├── (dashboard)/dashboard/page.tsx      # Protected dashboard
│   │   └── (marketing)/
│   │       ├── how-it-works/page.tsx           # How it works
│   │       ├── occasions/page.tsx              # Cultural occasions grid
│   │       └── pricing/page.tsx                # 3-tier pricing
│   ├── auth.ts                                  # Auth.js v5 config
│   ├── lib/
│   │   ├── openai.ts                           # OpenAI client singleton
│   │   ├── moderation.ts                       # 3-layer moderation pipeline
│   │   ├── rate-limit.ts                       # In-memory IP-based rate limiter
│   │   ├── stream-types.ts                     # StreamEvent + StreamingState shared types
│   │   ├── stream-generation.ts                # Server-side streaming generator (NDJSON)
│   │   ├── use-stream-generation.ts            # Client-side React hook for streaming
│   │   └── card-prompt.ts                      # Art-directed prompt builder for card generation
│   └── components/
│       ├── auth/
│       │   ├── session-provider.tsx             # NextAuth SessionProvider wrapper
│       │   ├── sign-in-button.tsx               # Google sign-in button
│       │   └── auth-cta.tsx                     # Post-generation sign-in CTA
│       ├── layout/
│       │   ├── header.tsx                       # Sticky header with nav + mobile menu
│       │   └── footer.tsx                       # Footer with links
│       ├── theme/
│       │   ├── theme-provider.tsx               # Light/dark/system theme context
│       │   └── theme-toggle.tsx                 # Theme cycle button
│       └── ui/
│           ├── button.tsx                       # Multi-variant button
│           ├── card.tsx                         # Compound card component
│           ├── prompt-input.tsx                 # Prompt textarea with submit
│           ├── image-gallery.tsx                # Generated image display
│           ├── folded-card.tsx                  # 3D folded card with parallax tilt
│           ├── sample-card-gallery.tsx          # Premium gallery with staggered reveal
│           ├── occasion-card.tsx                # Occasion link card
│           └── pricing-card.tsx                 # Pricing tier card
├── middleware.ts                                 # Route protection (dashboard only)
├── docs/                                        # Documentation
├── public/
├── .env.local                                   # Environment variables (git-ignored)
├── .env.example                                 # Template for env vars
├── next.config.ts
├── tsconfig.json
├── tailwind.config.ts
├── postcss.config.mjs
├── eslint.config.mjs
├── package.json
└── package-lock.json
```

### Moderation Pipeline (Three Layers)
1. **Layer 1 — Input Moderation**: `omni-moderation-latest` with strict 0.3 threshold (vs default 0.8)
2. **Layer 2 — Generation Safety**: Built-in `gpt-image-1` content policy
3. **Layer 3 — Output Moderation**: `gpt-4o-mini` vision analysis for greeting card appropriateness

### Version Management
```bash
npm run version:patch   # Bug fixes (0.0.1 → 0.0.2)
npm run version:minor   # New features (0.0.2 → 0.1.0)
npm run version:major   # Breaking changes (0.1.0 → 1.0.0)
```

### v0.0.1 Simplifications vs Production Target
| Aspect | v0.0.1 (Current) | v1.0.0 (Target) |
|---|---|---|
| Architecture | Standalone Next.js | Turborepo monorepo |
| Backend | Next.js API routes | Express on Lambda |
| Database | None (JWT sessions) | PostgreSQL + Prisma |
| Image storage | Base64 in response | Cloudinary CDN |
| Processing | Synchronous | SQS async pipeline |
| Payments | None | Stripe |
| Print/Mail | None | Lob |

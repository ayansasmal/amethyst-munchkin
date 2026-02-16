# Amethyst Munchkin — AI Custom Card Service

An end-to-end service that lets users create custom greeting cards with AI-generated imagery — using uploaded photos, fully AI-generated scenes, or a hybrid — then prints and mails them as physical cards to recipients worldwide.

## What Makes This Different

- **Hybrid AI** — Blends real family photos into fully AI-generated scenes (not just templates)
- **Cultural Intelligence** — First-class support for Diwali, Eid, Lunar New Year, Raksha Bandhan, Chuseok, and more
- **Diaspora-First** — Designed for US→India, US→UK corridors with local printing and postage
- **Privacy by Design** — User photos never touch our servers; uploaded directly to Cloudinary, auto-deleted in 48 hours

## How It Works

```
Upload Photo (optional) → Choose Occasion & Style → Describe Your Scene
    → AI Generates Card → Preview & Approve → Add Message
        → Enter Address → Pay → Card Printed & Mailed
```

1. **Upload** — Photos go directly from browser to Cloudinary (our servers never see them)
2. **Design** — Pick occasion, art style, and describe your dream scene
3. **Generate** — OpenAI GPT Image API creates a custom card design (hybrid or pure AI)
4. **Review** — Preview the result, regenerate up to 3 times if needed
5. **Personalize** — Add a personal message for the inside of the card
6. **Send** — Enter recipient address (Lob verifies it), pay via Stripe, card gets printed and mailed

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14+ (App Router), React 18+, TypeScript, Tailwind CSS |
| Backend | Node.js + Express, TypeScript |
| Database | PostgreSQL + Prisma ORM |
| AI Generation | OpenAI GPT Image API |
| Image Upload/CDN | Cloudinary |
| Print & Mail | Lob API |
| Payments | Stripe |
| Auth | NextAuth.js / Clerk |
| Hosting | Vercel (frontend) + AWS Lambda (backend) |
| Queue | AWS SQS |
| Monorepo | Turborepo |

## Project Structure

```
ai-card-service/
├── apps/
│   ├── web/                 # Next.js frontend (deployed to Vercel)
│   └── api/                 # Node.js backend (deployed to AWS Lambda)
├── packages/
│   └── shared/              # Shared types & constants
├── docs/                    # Architecture & integration documentation
├── CLAUDE.md                # AI assistant project context
└── turbo.json               # Turborepo config
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm 9+
- Docker (for local PostgreSQL)

### 1. Clone & Install

```bash
git clone <repo-url>
cd amethyst-munchkin
npm install
```

### 2. Start Database

```bash
docker run --name cardservice-db \
  -e POSTGRES_PASSWORD=devpass \
  -e POSTGRES_DB=cardservice \
  -p 5432:5432 -d postgres:16
```

### 3. Configure Environment

Copy the example env files and fill in your API keys:

**`apps/api/.env`**
```
DATABASE_URL=postgresql://postgres:devpass@localhost:5432/cardservice
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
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
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your-cloud-name
NEXT_PUBLIC_API_URL=http://localhost:3001/api
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
```

### 4. Set Up Database

```bash
cd apps/api
npx prisma migrate dev --name init
npx prisma generate
```

### 5. Run

```bash
# Terminal 1 — Backend
cd apps/api && npm run dev

# Terminal 2 — Frontend
cd apps/web && npm run dev
```

Frontend runs at `http://localhost:3000`, API at `http://localhost:3001/api`.

## External Services Setup

All services have free tiers sufficient for development:

| Service | What It Does | Free Tier | Sign Up |
|---|---|---|---|
| [Cloudinary](https://cloudinary.com/users/register_free) | Image upload, transform, CDN | 25 credits/month, no CC | GitHub OAuth |
| [OpenAI](https://platform.openai.com/signup) | AI card image generation | $5 deposit = ~1000 test images | Email |
| [Lob](https://dashboard.lob.com/register) | Print & mail physical cards | Unlimited test mode, no CC | Email |
| [Stripe](https://dashboard.stripe.com/register) | Payment processing | Unlimited test mode, no CC | Email |

**Total development cost: ~$1.65** (only OpenAI charges during dev; everything else is free).

## Architecture

```
Browser ──direct upload──→ Cloudinary (image storage)
   │
   └──API calls──→ Express API (Lambda) ──→ SQS Queue
                        │                       │
                        ├── PostgreSQL (RDS)     └── Worker Lambda
                        ├── Stripe (payments)         ├── OpenAI (AI generation)
                        └── Lob (webhooks)            ├── Cloudinary (store result)
                                                      └── Lob (print & mail)
```

Key architectural decisions:
- **Photos bypass our servers** — client uploads directly to Cloudinary for privacy
- **Async generation** — SQS decouples the 10-30s AI generation from the API response
- **Distributed printing** — Lob routes to the nearest printer, uses local postage
- **48-hour auto-delete** — uploaded photos are automatically purged from Cloudinary

## Documentation

Detailed documentation lives in `docs/`:

| Document | Description |
|---|---|
| [01 — Project Overview](docs/01-PROJECT-OVERVIEW.md) | Business context, competition, unit economics |
| [02 — Architecture](docs/02-ARCHITECTURE.md) | System design, data flow, AWS infrastructure |
| [03 — Cloudinary](docs/03-CLOUDINARY-INTEGRATION.md) | Image upload, transformation, cleanup |
| [04 — OpenAI](docs/04-OPENAI-IMAGE-GENERATION.md) | GPT Image API, prompt engineering |
| [05 — Lob](docs/05-LOB-PRINT-MAIL.md) | Print fulfillment, address verification |
| [06 — Privacy](docs/06-PRIVACY-COMPLIANCE.md) | GDPR, CCPA, data retention, DPIA |
| [07 — Database](docs/07-DATABASE-SCHEMA.md) | Prisma schema, models, indexes |
| [08 — API Design](docs/08-API-DESIGN.md) | REST endpoints, auth, error codes |
| [09 — Frontend](docs/09-FRONTEND-GUIDE.md) | Next.js pages, card creation wizard |
| [10 — Dev Setup](docs/10-DEVELOPMENT-SETUP.md) | Setup commands, free tiers, testing |

## Testing

```bash
# Unit tests (Jest)
npm test

# Integration tests (Supertest)
npm run test:integration

# Database viewer
npx prisma studio
```

- **Unit**: Prompt construction, PDF generation, address validation — mock all external APIs
- **Integration**: API endpoints, webhook handlers, order state machine transitions
- **E2E**: Manual checklist for MVP (see [docs/10](docs/10-DEVELOPMENT-SETUP.md))

## Pricing Tiers

| Tier | AI Model | Card Price | Target |
|---|---|---|---|
| Standard | GPT Image 1 Mini (medium) | $4.99 | Everyday cards |
| Premium | GPT Image 1.5 (high) | $14.99 | Special occasions |
| Luxury | GPT Image 1.5 (high) + letterpress | $19.99 | Phase 3 |

## Roadmap

- **Phase 1 (MVP)** — Cultural intelligence + hybrid AI, diaspora market corridors
- **Phase 2** — "Never Miss a Moment" subscription, collaborative/group cards
- **Phase 3** — "Memory Lane" AI face learning, premium print finishes (letterpress, wax seal)

---

## Getting Started (v0.0.1)

> **Current Phase**: MVP v0.0.1 — Standalone Next.js app with Google Auth and AI moderation pipeline.

### Quick Start
```bash
npm install
cp .env.example .env.local
# Add your API keys to .env.local
npm run dev
```

### Current Features
- Google OAuth authentication (NextAuth.js v5)
- Three-layer AI content moderation pipeline
- Image generation via OpenAI gpt-image-1
- Protected dashboard routes

### API Endpoints
| Endpoint | Method | Description |
|---|---|---|
| `/api/auth/*` | GET/POST | Authentication (NextAuth.js) |
| `/api/moderate` | POST | Text content moderation |
| `/api/moderate-image` | POST | Image content moderation |
| `/api/generate` | POST | Full generation + moderation pipeline |

See [docs/](./docs/) for detailed documentation.

## License

Private — All rights reserved.

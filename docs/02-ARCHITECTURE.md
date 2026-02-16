# 🏗️ System Architecture

## Design Principles

1. **Privacy by Design** — User photos never touch our servers; Cloudinary handles upload/storage
2. **Serverless First** — AWS Lambda + SQS for cost-effective, scalable processing
3. **SaaS Delegation** — Offload compliance-heavy operations to certified providers (Cloudinary, OpenAI, Lob)
4. **Ephemeral Data** — Auto-delete uploaded photos within 48 hours of card generation

---

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                        CLIENT (Next.js on Vercel)                   │
│  ┌──────────┐  ┌──────────────┐  ┌───────────┐  ┌──────────────┐  │
│  │  Upload   │  │  Card Editor │  │  Preview   │  │  Checkout    │  │
│  │  Widget   │  │  (AI Prompt) │  │  & Tweak   │  │  (Stripe)   │  │
│  └─────┬─────┘  └──────┬───────┘  └─────┬─────┘  └──────┬───────┘  │
└────────┼───────────────┼─────────────────┼───────────────┼──────────┘
         │               │                 │               │
         │ Direct Upload │                 │               │
         ▼               ▼                 ▼               ▼
┌─────────────┐  ┌──────────────────────────────────────────────────┐
│  CLOUDINARY │  │           BACKEND API (Node.js on Lambda)         │
│  (SaaS)     │  │  ┌────────────┐  ┌────────────┐  ┌───────────┐  │
│             │  │  │  Card API   │  │  User API   │  │ Webhook   │  │
│  • Upload   │  │  │  /cards/*   │  │  /users/*   │  │ Handlers  │  │
│  • Transform│  │  └──────┬─────┘  └────────────┘  └─────┬─────┘  │
│  • CDN      │  │         │                              │         │
│  • Face     │  │         ▼                              │         │
│    Detect   │  │  ┌──────────────┐                      │         │
│             │  │  │  SQS Queue    │◄─────────────────────┘         │
│             │  │  │  (async jobs) │                                │
│             │  │  └──────┬───────┘                                 │
│             │  └─────────┼────────────────────────────────────────┘
│             │            │
│             │            ▼
│             │  ┌──────────────────────────────────────────────────┐
│             │  │          WORKER (Lambda - SQS Triggered)          │
│             │  │                                                    │
│             │  │  1. Fetch photo URL from Cloudinary               │
│             │  │  2. Build prompt with user preferences             │
│             │  │  3. Call OpenAI GPT Image API                      │
│             │  │  4. Upload generated image to Cloudinary           │
│             │  │  5. Generate print-ready PDF                       │
│             │  │  6. Submit to Lob for printing                     │
│             │  │  7. Update order status in DB                      │
│             │  │                                                    │
│             │  └──────┬──────────────┬───────────────┬─────────────┘
│             │         │              │               │
└─────────────┘         ▼              ▼               ▼
                ┌──────────────┐ ┌──────────┐  ┌──────────────┐
                │  OpenAI API  │ │   Lob    │  │  PostgreSQL  │
                │  (GPT Image) │ │  (Print  │  │  (RDS)       │
                │              │ │  & Mail) │  │              │
                │  • Generate  │ │          │  │  • Users     │
                │  • No train  │ │  • Print │  │  • Orders    │
                │  • ZDR opt.  │ │  • Mail  │  │  • Cards     │
                └──────────────┘ │  • Track │  │  • Addresses │
                                 └──────────┘  └──────────────┘
```

---

## Data Flow — Card Creation Journey

### Step 1: Photo Upload (Client → Cloudinary)
```
User selects photo → Cloudinary Upload Widget (client-side)
                    → Cloudinary stores image
                    → Returns: { public_id, secure_url, width, height }
                    → Client sends public_id to our API
```
**Key**: Photo goes directly from user's browser to Cloudinary. Our backend only receives the `public_id` reference — never the raw image bytes.

### Step 2: Card Design (Client → Backend)
```
User selects:
  - Occasion (Christmas, Diwali, Birthday, etc.)
  - Style (Watercolor, Photorealistic, Illustration, Minimalist)
  - Scene description ("family on snowy cabin porch")
  - Message text
  - Recipient address

Client POSTs to → /api/cards/generate
```

### Step 3: AI Generation (Backend → OpenAI)
```
Worker Lambda picks up SQS message
  → Fetches Cloudinary image URL
  → Constructs prompt:
      "Create a [style] greeting card for [occasion].
       The card should show [scene description].
       Incorporate the people from the reference photo naturally.
       Card dimensions: 5x7 inches at 300 DPI."
  → Calls OpenAI GPT Image API
  → Receives generated image
  → Uploads result to Cloudinary (separate folder: /generated/)
  → Updates order status: "preview_ready"
```

### Step 4: Preview & Approval (Client)
```
User reviews generated card in browser
  → Can request regeneration (up to 3 attempts included)
  → Can edit message text
  → Approves final design
```

### Step 5: Payment (Client → Stripe)
```
Stripe Checkout Session → Payment confirmed
  → Webhook fires → Backend updates order: "paid"
  → Triggers print job
```

### Step 6: Print & Mail (Backend → Lob)
```
Worker generates print-ready PDF
  → Calls Lob API with:
      - PDF front (card design)
      - PDF back/inside (message + sender info)
      - Recipient address
      - Return address
  → Lob routes to nearest printer
  → Local postage delivery
  → Tracking events via Lob webhooks
```

### Step 7: Cleanup
```
After successful Lob submission:
  → Cloudinary: delete original uploaded photo (48-hour lifecycle)
  → Cloudinary: keep generated card image (for user's order history)
  → S3: delete temp PDF
```

---

## AWS Infrastructure

### Lambda Functions
| Function | Trigger | Purpose | Timeout |
|---|---|---|---|
| `api-handler` | API Gateway | REST API for frontend | 30s |
| `card-worker` | SQS | AI generation + print pipeline | 120s |
| `webhook-handler` | API Gateway | Stripe + Lob webhooks | 15s |
| `cleanup-worker` | CloudWatch Scheduled | Delete expired Cloudinary assets | 60s |

### SQS Queues
| Queue | Purpose | Visibility Timeout |
|---|---|---|
| `card-generation-queue` | AI image generation jobs | 180s |
| `print-submission-queue` | Lob print job submissions | 60s |
| `card-generation-dlq` | Dead letter queue for failed generations | N/A |

### Environment Variables
```bash
# Cloudinary
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# OpenAI
OPENAI_API_KEY=sk-...

# Lob
LOB_API_KEY=test_... (or live_...)

# Stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Database
DATABASE_URL=postgresql://user:pass@host:5432/cardservice

# App
APP_URL=https://your-domain.com
NODE_ENV=development
```

---

## Folder Structure

```
ai-card-service/
├── apps/
│   ├── web/                    # Next.js frontend (Vercel)
│   │   ├── app/
│   │   │   ├── (auth)/         # Auth pages
│   │   │   ├── (dashboard)/    # User dashboard
│   │   │   ├── create/         # Card creation flow
│   │   │   ├── preview/        # Card preview & edit
│   │   │   └── api/            # Next.js API routes (if needed)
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
│       │   ├── routes/
│       │   │   ├── cards.ts    # Card CRUD endpoints
│       │   │   ├── users.ts    # User management
│       │   │   └── webhooks.ts # Stripe + Lob webhooks
│       │   ├── workers/
│       │   │   ├── cardGenerator.ts   # AI generation pipeline
│       │   │   ├── printSubmitter.ts  # Lob submission
│       │   │   └── cleanup.ts         # Asset cleanup
│       │   ├── services/
│       │   │   ├── cloudinary.ts      # Cloudinary service
│       │   │   ├── openai.ts          # OpenAI image gen service
│       │   │   ├── lob.ts             # Lob print service
│       │   │   └── stripe.ts          # Payment service
│       │   ├── models/
│       │   │   ├── user.ts
│       │   │   ├── card.ts
│       │   │   ├── order.ts
│       │   │   └── address.ts
│       │   └── utils/
│       │       ├── prompts.ts         # AI prompt templates
│       │       └── pdfGenerator.ts    # Print-ready PDF builder
│       ├── prisma/
│       │   └── schema.prisma          # Database schema
│       └── serverless.yml             # AWS Lambda config
│
├── packages/
│   └── shared/                 # Shared types & utilities
│       ├── types/
│       └── constants/
│
├── docs/                       # These documentation files
├── package.json                # Monorepo root
└── turbo.json                  # Turborepo config
```

---

## Key Design Decisions

### Why Cloudinary for uploads (not S3 directly)?
- **Compliance**: Cloudinary is GDPR-certified, handles biometric data processing
- **No server involvement**: Client uploads directly to Cloudinary, our backend never touches raw photos
- **Built-in face detection**: Useful for hybrid AI scenes
- **CDN delivery**: Generated card previews served fast globally
- **Auto-delete lifecycle**: Configurable asset expiration

### Why SQS between API and Worker?
- AI generation takes 10-30 seconds — too long for synchronous API response
- Retry logic built into SQS (with DLQ for failures)
- Can scale workers independently of API
- Natural rate limiting for OpenAI API calls

### Why Lob over self-hosted printing?
- Distributed print network — prints near recipient, uses local postage
- No printer management, no inventory
- API-driven with tracking webhooks
- International coverage without managing carriers

---

## MVP v0.0.1 Architecture

The current implementation uses a simplified standalone Next.js architecture as a stepping stone to the production system described above.

```
┌─────────────────────────────────┐
│         Next.js App             │
│  ┌───────────┐ ┌─────────────┐ │
│  │ App Router │ │ API Routes  │ │
│  │  (Pages)   │ │  /api/*     │ │
│  └───────────┘ └──────┬──────┘ │
│                       │        │
│  ┌────────────────────┴──────┐ │
│  │   Moderation Pipeline     │ │
│  │  L1: Text → L2: Gen →    │ │
│  │  L3: Vision               │ │
│  └────────────────────┬──────┘ │
└───────────────────────┼────────┘
                        │
              ┌─────────┴─────────┐
              │    OpenAI API     │
              │ • Moderation      │
              │ • gpt-image-1     │
              │ • gpt-4o-mini     │
              └───────────────────┘
```

### Migration Path to Production
- API routes → Express backend on Lambda
- In-process moderation → SQS async workers
- JWT sessions → PostgreSQL + Prisma user model
- Direct OpenAI URLs → Cloudinary CDN storage

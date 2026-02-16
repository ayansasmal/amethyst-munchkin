# 🚀 Development Setup Guide

## Goal: Full working MVP for $0-$5 total

---

## Step-by-Step Setup

### 1. Prerequisites
```bash
node -v   # 18+ required
npm -v    # 9+ 
git -v
```

### 2. Create Monorepo
```bash
npx create-turbo@latest ai-card-service
cd ai-card-service

# Frontend
npx create-next-app@latest apps/web --typescript --tailwind --app --src-dir

# Backend
mkdir -p apps/api/src/{routes,services,workers,models,utils}
cd apps/api
npm init -y
npm install express cors helmet dotenv prisma @prisma/client
npm install cloudinary openai stripe
npm install -D typescript @types/express @types/node ts-node nodemon
npx tsc --init
cd ../..
```

### 3. Free Tier Account Setup

#### Cloudinary (FREE — forever)
```
1. Go to: https://cloudinary.com/users/register_free
2. Sign up with GitHub
3. No credit card needed
4. Dashboard → Copy: cloud_name, api_key, api_secret
5. Settings → Upload → Add Upload Preset:
   - Name: card_photos
   - Signing Mode: Signed
   - Folder: user-uploads
   - Allowed formats: jpg, png, webp, heic
6. Settings → Add-ons → Enable "Advanced Facial Attributes" (free tier)
```
**Free allocation**: 25 credits/month = ~25,000 transformations or 25GB storage

#### OpenAI ($5 minimum deposit)
```
1. Go to: https://platform.openai.com/signup
2. Add $5 payment (minimum to unlock image generation)
3. Settings → API Keys → Create new key
4. Settings → Billing → Set monthly usage limit to $5
5. ALTERNATIVE: Azure free tier ($200 for 30 days)
   → https://azure.microsoft.com/free
   → Create "Azure OpenAI Service" resource
   → Deploy gpt-image-1-mini model
```
**$5 gets you**: ~250-1,000 test image generations depending on quality

#### Lob (FREE test mode)
```
1. Go to: https://dashboard.lob.com/register
2. Account starts in Test mode automatically
3. Settings → API Keys → Copy test key (starts with test_)
4. No credit card needed for test mode
5. Test mode simulates full pipeline with fake tracking
```

#### Stripe (FREE test mode)
```
1. Go to: https://dashboard.stripe.com/register
2. Copy test keys: pk_test_... and sk_test_...
3. Use test card: 4242 4242 4242 4242 (any expiry, any CVC)
4. No charges in test mode
```

#### PostgreSQL (FREE local)
```bash
# Option A: Docker (recommended)
docker run --name cardservice-db -e POSTGRES_PASSWORD=devpass \
  -e POSTGRES_DB=cardservice -p 5432:5432 -d postgres:16

# Option B: Supabase free tier (cloud, no Docker needed)
# https://supabase.com → Create project → Connection string in settings

# Option C: Neon free tier (cloud, serverless Postgres)
# https://neon.tech → 512MB free
```

### 4. Environment File
```bash
# apps/api/.env
DATABASE_URL=postgresql://postgres:devpass@localhost:5432/cardservice

CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

OPENAI_API_KEY=sk-your-key-here
OPENAI_IMAGE_MODEL=gpt-image-1-mini

LOB_API_KEY=test_your-lob-key

STRIPE_SECRET_KEY=sk_test_your-stripe-key
STRIPE_WEBHOOK_SECRET=whsec_your-webhook-secret

APP_URL=http://localhost:3000
NODE_ENV=development
```

```bash
# apps/web/.env.local
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your-cloud-name
NEXT_PUBLIC_API_URL=http://localhost:3001/api
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your-key
```

### 5. Database Setup
```bash
cd apps/api
npx prisma init
# Copy schema from 07-DATABASE-SCHEMA.md into prisma/schema.prisma
npx prisma migrate dev --name init
npx prisma generate
```

### 6. Run Development
```bash
# Terminal 1: Backend
cd apps/api
npm run dev   # nodemon + ts-node

# Terminal 2: Frontend
cd apps/web
npm run dev   # Next.js dev server

# Terminal 3: Database viewer (optional)
npx prisma studio
```

---

## Cost Tracking During Development

### OpenAI Spend Dashboard
```
https://platform.openai.com/usage
→ Monitor daily spend
→ Set hard limit at $5/month during dev
```

### Development Budget Breakdown
| Activity | Estimated Cost |
|---|---|
| 50 test image generations (low quality) | ~$0.25 |
| 20 medium-quality generations | ~$0.40 |
| 5 high-quality generations (demo) | ~$1.00 |
| Cloudinary | $0.00 |
| Lob test mode | $0.00 |
| Stripe test mode | $0.00 |
| PostgreSQL (local/free cloud) | $0.00 |
| **Total dev phase** | **~$1.65** |

### Cost-Saving Tips
1. **Cache prompts during dev** — if same prompt, reuse previous result
2. **Use `low` quality** for all testing — switch to `medium`/`high` only for demos
3. **DALL·E 2** at $0.016/image for pure prompt iteration testing
4. **Mock the OpenAI service** for UI development — return a static image URL
5. **Set OpenAI usage limit** to $5/month to prevent accidents

---

## Testing Strategy

### Unit Tests
```bash
npm install -D jest @types/jest ts-jest
```
- Test prompt construction logic
- Test PDF generation
- Test address validation logic
- Mock all external APIs

### Integration Tests
```bash
npm install -D supertest @types/supertest
```
- Test API endpoints with mocked services
- Test webhook handlers
- Test order state machine transitions

### E2E Tests (Manual Checklist for MVP)
```
☐ Upload photo → appears in Cloudinary dashboard
☐ Generate card → image appears in preview
☐ Regenerate → new image, attempt counter increments
☐ Add message → text saved correctly
☐ Enter address → Lob verification runs
☐ Stripe checkout → payment succeeds (test mode)
☐ Lob submission → postcard created (test mode)
☐ Webhook: payment → order status updates
☐ Webhook: Lob mailed → tracking info appears
☐ Delete account → all Cloudinary assets removed
```

---

## Going to Production Checklist

```
☐ Switch Lob API key: test_ → live_
☐ Switch Stripe keys: test → live
☐ Enable Stripe webhook for production URL
☐ Set up Lob webhooks for production URL
☐ Configure Cloudinary auto-cleanup (48-hour lifecycle)
☐ Sign DPAs with Cloudinary, OpenAI, Lob
☐ Write & publish Privacy Policy
☐ Implement cookie consent banner
☐ Set up CloudWatch alerts for Lambda errors
☐ Enable RDS encryption at rest
☐ Set OpenAI usage limit appropriately for expected volume
☐ Load test the generation pipeline
☐ Set up Sentry/error tracking
☐ Configure custom domain + SSL
```

---

## Useful Development Commands

```bash
# Generate Prisma client after schema changes
npx prisma generate

# Reset database (drops all data)
npx prisma migrate reset

# View database
npx prisma studio

# Test Cloudinary upload from CLI
curl -X POST https://api.cloudinary.com/v1_1/YOUR_CLOUD/image/upload \
  -F "file=@test-photo.jpg" \
  -F "upload_preset=card_photos"

# Test OpenAI image generation
node -e "
const OpenAI = require('openai');
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
client.images.generate({
  model: 'dall-e-2',
  prompt: 'A beautiful watercolor Diwali greeting card',
  size: '1024x1024',
}).then(r => console.log(r.data[0].url));
"

# Test Lob address verification
node -e "
const Lob = require('lob')(process.env.LOB_API_KEY);
Lob.usVerifications.verify({
  primary_line: '185 Berry St Suite 6100',
  city: 'San Francisco',
  state: 'CA',
  zip_code: '94107'
}).then(r => console.log(r));
"
```

---

## Quick Start (MVP v0.0.1)

### Prerequisites
- Node.js 18+
- npm 9+
- Google Cloud Console project with OAuth 2.0 credentials
- OpenAI API key

### Setup

```bash
# 1. Clone and install
git clone <repo-url>
cd amethyst-munchkin
npm install

# 2. Configure environment
cp .env.example .env.local
# Edit .env.local with your API keys

# 3. Run development server
npm run dev
# App available at http://localhost:3000
```

### Environment Variables

| Variable | Required | Description |
|---|---|---|
| `OPENAI_API_KEY` | Yes | OpenAI API key for moderation + generation |
| `GOOGLE_CLIENT_ID` | Yes | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Yes | Google OAuth client secret |
| `NEXTAUTH_SECRET` | Yes | Random secret for JWT signing (`openssl rand -base64 32`) |
| `NEXTAUTH_URL` | Yes | App URL (`http://localhost:3000` for dev) |
| `AUTH_TRUST_HOST` | Yes | Set to `true` for local development |

### Google OAuth Setup
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create OAuth 2.0 credentials
3. Set authorized redirect URI to: `http://localhost:3000/api/auth/callback/google`
4. Copy Client ID and Secret to `.env.local`

### Version Management
```bash
npm run version:patch   # 0.0.1 → 0.0.2 (bug fixes)
npm run version:minor   # 0.0.2 → 0.1.0 (new features)
npm run version:major   # 0.1.0 → 1.0.0 (breaking changes)
```

### Testing API Endpoints
```bash
# Text moderation (requires auth cookie)
curl -X POST http://localhost:3000/api/moderate \
  -H "Content-Type: application/json" \
  -d '{"text": "A beautiful sunset greeting card"}'

# Image generation (requires auth cookie)
curl -X POST http://localhost:3000/api/generate \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Festive Diwali card with diyas"}'
```

> **Note**: The monorepo setup described above is the target for v1.0.0. For now, everything runs as a single Next.js app.

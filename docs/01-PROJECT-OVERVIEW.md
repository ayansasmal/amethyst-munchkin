# 🎴 AI Custom Card Service — Project Overview

## Business Concept

An end-to-end service that lets users create custom greeting cards (holidays, birthdays, occasions) with AI-generated imagery — using uploaded photos, fully AI-generated scenes, or a hybrid — then prints and mails them as physical cards to recipients worldwide.

---

## Value Proposition

- **For Users**: Upload photos → AI generates unique card design → add personal message → physical card arrives at recipient's door
- **For the Market**: Fills the gap between template-based services (Shutterfly) and AI-only digital generators (no printing)
- **Diaspora Wedge**: Culturally intelligent cards for Diwali, Eid, Lunar New Year — designed in US/UK, printed & mailed locally in India/Asia

---

## Competitive Landscape

### AI-First Card + Physical Delivery
| Competitor | Model | Price | Key Feature |
|---|---|---|---|
| Silly Robot Cards | Upload photos, AI generates quirky card | ~$3.99/card | Retro/quirky aesthetic only |
| YoursTruly.ai | Upload event photos, AI creates card | Varies | Partners with local printers |
| TouchNote | AI photo swap into templates | Varies | Global print from UK, US, NL, AU |

### Template-Based (No AI Generation)
| Competitor | Model | Gap |
|---|---|---|
| Shutterfly | 700+ templates, Mail-For-Me | No AI imagery generation |
| Minted | 1700+ artist templates | Minimum 25 cards, no AI |
| Snapfish | Templates, Mail for Me | No AI generation |

### Key Market Gaps
1. **No true hybrid AI** — nobody blends real family photos into fully AI-generated scenes well
2. **Western-centric only** — almost zero support for Diwali, Eid, Lunar New Year, Raksha Bandhan
3. **No relationship layer** — every competitor treats each card as a one-off transaction
4. **No group/collaborative cards** — physical cards are always solo today

---

## Differentiation Strategy

### Phase 1 (MVP) — Cultural Intelligence + Hybrid AI
- Diaspora market wedge: US→India, US→UK corridors
- Bilingual/multilingual card support
- Hybrid AI scenes (real faces + AI-generated backgrounds)

### Phase 2 — Retention
- Subscription: "Never Miss a Moment" — proactive card suggestions before important dates
- Collaborative/group cards with shared links

### Phase 3 — Moat
- "Memory Lane" — AI learns faces, suggests cards proactively
- Premium tier: thick cotton stock, letterpress, wax seal ($12-20/card)

---

## Unit Economics

### Standard Card (GPT Image 1 Mini, medium quality)
| Component | Cost |
|---|---|
| AI image generation | ~$0.02-0.04 |
| Cloudinary (upload/transform) | ~$0.01-0.02 |
| Print + postage via Lob (US domestic) | ~$1.50-2.50 |
| Payment processing (Stripe) | ~$0.12-0.15 |
| **Total COGS** | **~$1.70-2.70** |
| **Revenue at $4.99** | **~45-65% gross margin** |

### Premium Card (GPT Image 1.5, high quality)
| Component | Cost |
|---|---|
| AI image generation | ~$0.40-0.60 |
| Premium print + postage | ~$3.00-5.00 |
| **Total COGS** | **~$4.00-6.40** |
| **Revenue at $14.99** | **~57-73% gross margin** |

---

## Project Documentation Index

| Document | Description |
|---|---|
| `01-PROJECT-OVERVIEW.md` | This file — business context, competition, economics |
| `02-ARCHITECTURE.md` | System architecture, data flow, AWS infrastructure |
| `03-CLOUDINARY-INTEGRATION.md` | Image upload, transformation, storage — with code |
| `04-OPENAI-IMAGE-GENERATION.md` | DALL-E / GPT Image API integration — with code |
| `05-LOB-PRINT-MAIL.md` | Print & mail fulfillment API integration — with code |
| `06-PRIVACY-COMPLIANCE.md` | GDPR, CCPA, DPA requirements, data flow security |
| `07-DATABASE-SCHEMA.md` | Data models, relationships, storage design |
| `08-API-DESIGN.md` | REST API endpoints for the card service |
| `09-FRONTEND-GUIDE.md` | React/Next.js frontend implementation notes |
| `10-DEVELOPMENT-SETUP.md` | Free tier setup, local dev environment, cost optimization |

---

## Tech Stack

| Layer | Technology | Why |
|---|---|---|
| **Frontend** | Next.js (React) | SSR for SEO, App Router, great DX |
| **Backend** | Node.js + Express/Fastify | Your core strength, 8/10 proficiency |
| **Image Upload** | Cloudinary | GDPR-compliant SaaS, free tier, no self-hosted storage |
| **AI Generation** | OpenAI GPT Image API | No-training policy, DPA available, best prompt-following |
| **Print & Mail** | Lob API | Distributed print network, intelligent routing, tracking |
| **Payments** | Stripe | Standard, well-documented, test mode free |
| **Database** | PostgreSQL (RDS) | Reliable, your AWS experience |
| **Auth** | NextAuth.js / Clerk | Quick setup, social login |
| **Hosting** | Vercel (frontend) + AWS Lambda (backend) | Serverless, cost-effective at low scale |
| **Queue** | AWS SQS | Async card generation pipeline |
| **Storage** | Cloudinary (images) + S3 (generated PDFs, temp) | Minimal self-hosted data |

---

## Version Roadmap

### v0.0.1 — MVP (Current)
- Standalone Next.js app (no monorepo)
- Google OAuth via NextAuth.js v5 (JWT sessions)
- OpenAI image generation (`gpt-image-1`)
- Three-layer moderation pipeline (input text → generation safety → output vision)
- API routes: `/api/auth/*`, `/api/moderate`, `/api/moderate-image`, `/api/generate`
- No database, Cloudinary, Lob, or Stripe

### v0.1.0 — Enhanced MVP
- Cloudinary integration for image upload/CDN
- Basic card editor UI
- Stripe checkout (single purchase)

### v1.0.0 — Production
- Full monorepo (Turborepo) with Express backend
- AWS Lambda + SQS async pipeline
- Lob print & mail integration
- PostgreSQL + Prisma
- Cultural occasion templates

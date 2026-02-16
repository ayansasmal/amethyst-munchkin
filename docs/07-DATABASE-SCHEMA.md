# 💾 Database Schema

## ORM: Prisma with PostgreSQL

---

## Prisma Schema

### `prisma/schema.prisma`
```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ─── USER ────────────────────────────────────────

model User {
  id            String    @id @default(cuid())
  email         String    @unique
  name          String?
  passwordHash  String?              // Null if using OAuth
  provider      AuthProvider @default(EMAIL)
  avatarUrl     String?
  
  // Subscription & preferences
  plan          Plan      @default(FREE)
  timezone      String    @default("UTC")
  language      String    @default("en")
  
  // Privacy
  consentPhotos    Boolean  @default(false)  // GDPR Article 9 consent
  consentMarketing Boolean  @default(false)
  consentDate      DateTime?
  
  // Relations
  cards         Card[]
  orders        Order[]
  addresses     Address[]
  importantDates ImportantDate[]     // For "Never Miss a Moment" feature
  
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  deletedAt     DateTime?            // Soft delete for GDPR
  
  @@map("users")
}

enum AuthProvider {
  EMAIL
  GOOGLE
  GITHUB
  APPLE
}

enum Plan {
  FREE        // 1 free card per month
  STANDARD    // Pay per card
  PREMIUM     // Subscription with premium features
}

// ─── ADDRESS ─────────────────────────────────────

model Address {
  id          String  @id @default(cuid())
  userId      String
  user        User    @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  label       String?              // "Mom", "Office", "Grandma"
  name        String               // Recipient name
  line1       String               // Encrypted at application level
  line2       String?
  city        String
  state       String?
  postalCode  String
  country     String  @default("US") // ISO 3166-1 alpha-2
  
  // Lob verification
  verified    Boolean @default(false)
  lobVerificationId String?
  deliverable Boolean @default(true)
  
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  orders      Order[]
  
  @@map("addresses")
}

// ─── CARD (Design/Template) ──────────────────────

model Card {
  id                String    @id @default(cuid())
  userId            String
  user              User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  // Card design parameters
  occasion          Occasion
  style             CardStyle
  sceneDescription  String               // User's scene prompt
  culturalContext   String?              // Cultural notes for AI
  messageText       String?              // Personal message for inside
  
  // Photo references (Cloudinary public IDs, NOT raw data)
  uploadedPhotoIds  String[]   @default([])   // Original photo references
  
  // Generated design (Cloudinary public IDs)
  generatedImageId  String?              // AI-generated card front
  generatedInsideId String?              // Card inside/back
  
  // AI generation metadata
  aiModel           String?              // e.g., "gpt-image-1-mini"
  aiQuality         String?              // "low", "medium", "high"
  aiCost            Float?               // Cost of generation
  aiPromptUsed      String?              // Full prompt sent to OpenAI
  aiRevisedPrompt   String?              // OpenAI's revised prompt
  generationAttempts Int       @default(0)
  
  // Status
  status            CardStatus @default(DRAFT)
  
  // Relations
  orders            Order[]
  
  createdAt         DateTime  @default(now())
  updatedAt         DateTime  @updatedAt
  
  @@map("cards")
}

enum Occasion {
  CHRISTMAS
  DIWALI
  EID
  LUNAR_NEW_YEAR
  HOLI
  RAKSHA_BANDHAN
  CHUSEOK
  NOWRUZ
  BIRTHDAY
  WEDDING
  ANNIVERSARY
  MOTHERS_DAY
  FATHERS_DAY
  VALENTINES
  THANKSGIVING
  GRADUATION
  NEW_BABY
  SYMPATHY
  THANK_YOU
  CUSTOM
}

enum CardStyle {
  WATERCOLOR
  PHOTOREALISTIC
  ILLUSTRATION
  MINIMALIST
  RETRO
  ANIME
  ABSTRACT
  COLLAGE
}

enum CardStatus {
  DRAFT              // User still editing
  GENERATING         // AI generation in progress
  PREVIEW_READY      // Generated, awaiting user approval
  GENERATION_FAILED  // AI generation failed
  APPROVED           // User approved design
  ARCHIVED           // Old design, not used
}

// ─── ORDER ───────────────────────────────────────

model Order {
  id              String      @id @default(cuid())
  userId          String
  user            User        @relation(fields: [userId], references: [id])
  
  cardId          String
  card            Card        @relation(fields: [cardId], references: [id])
  
  addressId       String
  address         Address     @relation(fields: [addressId], references: [id])
  
  // Pricing
  cardTier        CardTier    @default(STANDARD)
  basePrice       Float                // Card price
  printCost       Float?               // Actual Lob cost
  aiCost          Float?               // AI generation cost
  shippingCost    Float?               // Postage cost
  totalPrice      Float                // What user paid
  currency        String      @default("USD")
  
  // Payment
  stripePaymentIntentId String?  @unique
  stripeSessionId       String?
  paymentStatus         PaymentStatus @default(PENDING)
  
  // Fulfillment
  lobPostcardId   String?     @unique  // Lob's ID for tracking
  printStatus     PrintStatus @default(NOT_SUBMITTED)
  trackingNumber  String?
  expectedDelivery DateTime?
  actualDelivery   DateTime?
  
  // Status
  status          OrderStatus @default(CREATED)
  
  createdAt       DateTime    @default(now())
  updatedAt       DateTime    @updatedAt
  
  // Status history for audit trail
  statusHistory   OrderStatusHistory[]
  
  @@map("orders")
}

enum CardTier {
  STANDARD     // GPT Image 1 Mini, standard print
  PREMIUM      // GPT Image 1.5, premium stock
  LUXURY       // GPT Image 1.5 High, letterpress/foil
}

enum PaymentStatus {
  PENDING
  PROCESSING
  SUCCEEDED
  FAILED
  REFUNDED
}

enum PrintStatus {
  NOT_SUBMITTED
  SUBMITTED
  RENDERING
  MAILED
  IN_TRANSIT
  DELIVERED
  RETURNED
  FAILED
}

enum OrderStatus {
  CREATED
  PAYMENT_PENDING
  PAID
  GENERATING
  PREVIEW_READY
  APPROVED
  PRINT_SUBMITTED
  MAILED
  DELIVERED
  CANCELLED
  REFUNDED
  FAILED
}

// ─── ORDER STATUS HISTORY ────────────────────────

model OrderStatusHistory {
  id        String      @id @default(cuid())
  orderId   String
  order     Order       @relation(fields: [orderId], references: [id], onDelete: Cascade)
  
  fromStatus OrderStatus?
  toStatus   OrderStatus
  metadata   Json?               // Additional context (error messages, tracking info)
  
  createdAt  DateTime   @default(now())
  
  @@map("order_status_history")
}

// ─── IMPORTANT DATES (Phase 2: Subscription) ─────

model ImportantDate {
  id          String   @id @default(cuid())
  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  label       String               // "Mom's Birthday", "Wedding Anniversary"
  date        DateTime             // The actual date
  recurring   Boolean  @default(true)  // Repeat yearly
  occasion    Occasion
  
  // Auto-card preferences
  autoGenerate Boolean @default(false)  // Auto-suggest card
  addressId   String?              // Default recipient for this date
  style       CardStyle?           // Preferred style
  
  // Reminder
  reminderDays Int     @default(14)    // Days before to remind/generate
  lastReminded DateTime?
  
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  @@map("important_dates")
}
```

---

## Key Indexes

```prisma
// Add to respective models for query performance

@@index([userId, status])           // on Card: user's cards by status
@@index([userId, createdAt])        // on Order: user's order history
@@index([status, createdAt])        // on Order: admin order management
@@index([lobPostcardId])            // on Order: webhook lookup
@@index([stripePaymentIntentId])    // on Order: payment webhook lookup
@@index([userId, date])             // on ImportantDate: upcoming reminders
```

---

## Migration Commands

```bash
# Generate migration from schema changes
npx prisma migrate dev --name init

# Apply to production
npx prisma migrate deploy

# Generate Prisma client
npx prisma generate

# Seed development data
npx prisma db seed
```

---

## Important Data Notes

1. **Photos are NOT in the DB** — only Cloudinary `public_id` strings are stored
2. **Addresses are encrypted** — use application-level encryption (e.g., `@encrypted` decorator or middleware)
3. **Stripe data is minimal** — only payment intent IDs, never card numbers
4. **Soft deletes** — users have `deletedAt` for GDPR deletion tracking
5. **Status history** — full audit trail for every order status change

---

## v0.0.1 Note

No database is used in MVP v0.0.1. The current approach:
- **Authentication**: NextAuth.js v5 JWT sessions (stateless, no session storage)
- **User data**: Derived from Google OAuth profile (name, email, image) — not persisted
- **Card data**: Generated on-demand, returned as base64 — not stored
- **Orders**: No order system yet

The Prisma schema defined above is the target for v1.0.0 when PostgreSQL is introduced.

# 🔌 REST API Design

## Base URL
```
Development: http://localhost:3001/api
Production:  https://api.your-domain.com/api
```

## Authentication
- **JWT Bearer tokens** via `Authorization: Bearer <token>`
- Issued on login/signup, refreshed via `/auth/refresh`

---

## Endpoints

### Auth
```
POST   /auth/signup          → Create account (email/password or OAuth)
POST   /auth/login           → Login, returns JWT
POST   /auth/refresh         → Refresh JWT token
POST   /auth/forgot-password → Send reset email
POST   /auth/reset-password  → Reset with token
DELETE /auth/logout           → Invalidate token
```

### Upload
```
GET    /upload/signature     → Generate Cloudinary upload signature
                               Returns: { signature, timestamp, cloudName, apiKey }
                               Client uses this to upload directly to Cloudinary
```

### Cards
```
POST   /cards                → Create new card (draft)
                               Body: { occasion, style, sceneDescription, culturalContext?,
                                       uploadedPhotoIds?, messageText? }
                               Returns: { cardId, status: "DRAFT" }

GET    /cards                → List user's cards
                               Query: ?status=DRAFT&page=1&limit=10
                               Returns: { cards: [...], total, page }

GET    /cards/:id            → Get card details
                               Returns: { card, previewUrl?, generationStatus }

PUT    /cards/:id            → Update card (before generation)
                               Body: { sceneDescription?, style?, messageText? }

POST   /cards/:id/generate   → Trigger AI generation
                               Body: { quality?: "low" | "medium" | "high" }
                               Returns: { status: "GENERATING", estimatedTime: 30 }

POST   /cards/:id/regenerate → Re-generate with same/modified params
                               Body: { sceneDescription?, style? }
                               Limit: 3 regenerations per card

POST   /cards/:id/approve    → Approve generated design
                               Returns: { status: "APPROVED" }

DELETE /cards/:id            → Delete card (and Cloudinary assets)
```

### Orders
```
POST   /orders               → Create order from approved card
                               Body: { cardId, addressId, cardTier, senderName,
                                       senderAddressId }
                               Returns: { orderId, totalPrice, stripeSessionUrl }

GET    /orders                → List user's orders
                               Query: ?status=DELIVERED&page=1&limit=10

GET    /orders/:id            → Get order details with tracking
                               Returns: { order, trackingEvents, estimatedDelivery }

POST   /orders/:id/cancel     → Cancel order (before print submission)
                               Returns: { refundStatus }
```

### Addresses
```
POST   /addresses             → Add address to address book
                               Body: { label?, name, line1, line2?, city,
                                       state?, postalCode, country }
                               Auto-verifies via Lob

GET    /addresses              → List user's addresses

PUT    /addresses/:id          → Update address

DELETE /addresses/:id          → Remove address

POST   /addresses/verify       → Verify an address without saving
                               Body: { line1, city, state, postalCode, country }
                               Returns: { deliverable, correctedAddress }
```

### User / Account
```
GET    /users/me               → Get current user profile
PUT    /users/me               → Update profile (name, language, timezone)
DELETE /users/me               → Delete account (GDPR right to erasure)
GET    /users/me/data-export   → Export all user data (GDPR right to access)
PUT    /users/me/consent       → Update consent preferences
```

### Important Dates (Phase 2)
```
POST   /dates                  → Add important date
GET    /dates                  → List all dates
PUT    /dates/:id              → Update date
DELETE /dates/:id              → Remove date
GET    /dates/upcoming         → Get dates in next 30 days (for reminders)
```

### Webhooks (Internal - not user-facing)
```
POST   /webhooks/stripe        → Stripe payment events
POST   /webhooks/lob           → Lob tracking events
POST   /webhooks/cloudinary    → Cloudinary upload/moderation events (optional)
```

---

## Response Format

### Success
```json
{
  "success": true,
  "data": { ... }
}
```

### Error
```json
{
  "success": false,
  "error": {
    "code": "CARD_NOT_FOUND",
    "message": "Card with ID xyz not found",
    "status": 404
  }
}
```

### Pagination
```json
{
  "success": true,
  "data": {
    "items": [...],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 42,
      "totalPages": 5
    }
  }
}
```

---

## Error Codes

| Code | HTTP | Meaning |
|---|---|---|
| `AUTH_REQUIRED` | 401 | Missing or invalid token |
| `FORBIDDEN` | 403 | Not authorized for this resource |
| `NOT_FOUND` | 404 | Resource doesn't exist |
| `VALIDATION_ERROR` | 400 | Invalid request body |
| `CARD_NOT_APPROVED` | 400 | Card must be approved before ordering |
| `GENERATION_LIMIT` | 429 | Max regeneration attempts reached |
| `ADDRESS_UNDELIVERABLE` | 400 | Address failed Lob verification |
| `PAYMENT_FAILED` | 402 | Stripe payment declined |
| `GENERATION_FAILED` | 500 | AI generation error |
| `PRINT_FAILED` | 500 | Lob submission error |

---

## Rate Limits

| Endpoint | Limit | Window |
|---|---|---|
| `/auth/*` | 10 | per minute |
| `/cards/*/generate` | 5 | per hour per user |
| `/upload/signature` | 20 | per hour per user |
| All other endpoints | 100 | per minute per user |

---

## MVP v0.0.1 Endpoints

The current implementation uses Next.js API routes instead of the Express backend described above.

### Authentication
| Method | Endpoint | Description |
|---|---|---|
| GET/POST | `/api/auth/*` | NextAuth.js v5 handlers (login, callback, session, signout) |

### Moderation
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/moderate` | Required | Text moderation (Layer 1) |
| POST | `/api/moderate-image` | Required | Image moderation (Layer 3) |

### Generation
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/generate` | Required | Full 3-layer pipeline: moderate → generate → verify |

### Request/Response Formats

**POST /api/moderate**
```json
// Request
{ "text": "A beautiful sunset greeting card" }
// Response (safe)
{ "safe": true, "scores": { "violence": 0.001, ... } }
// Response (unsafe)
{ "safe": false, "reason": "Content flagged in categories: violence", "layer": "input" }
```

**POST /api/generate**
```json
// Request
{ "prompt": "Festive Diwali card with diyas and rangoli" }
// Response (success)
{ "success": true, "imageBase64": "iVBORw0KGgo..." }
// Response (blocked)
{ "success": false, "error": "Content flagged...", "failedAt": "input" }
```

### Migration to Production
These API routes will be replaced by the Express backend endpoints defined above, maintaining the same request/response contracts where possible.

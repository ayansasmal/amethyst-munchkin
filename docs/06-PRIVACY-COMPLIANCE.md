# 🔒 Privacy & Compliance Guide

## Core Privacy Architecture

Our service is designed so that **user photos never touch our servers**. All image handling is delegated to GDPR-certified SaaS providers (Cloudinary, OpenAI). Our backend only manages orchestration, order data, and metadata.

---

## Data Flow & Roles

```
USER → uploads photo → CLOUDINARY (Data Processor)
                              ↓
OUR SERVICE (Data Controller) → sends Cloudinary URL + prompt → OPENAI (Data Processor)
                              ↓
OUR SERVICE → sends generated PDF + address → LOB (Data Processor)
                              ↓
LOB → prints & mails physical card → RECIPIENT
```

### GDPR Roles
| Entity | Role | Data Handled |
|---|---|---|
| **Our Service** | Data Controller | User accounts, order records, addresses, payment refs |
| **Cloudinary** | Data Processor | Uploaded photos, generated card images |
| **OpenAI** | Data Processor | Photo URLs (for hybrid gen), text prompts, generated images |
| **Lob** | Data Processor | Print PDFs, recipient addresses, sender addresses |
| **Stripe** | Data Processor | Payment information |

---

## Required Agreements (DPAs)

You MUST sign Data Processing Agreements with each processor:

| Provider | DPA Available | How to Get |
|---|---|---|
| **Cloudinary** | Yes | Contact support or Enterprise sales |
| **OpenAI** | Yes | Complete form at openai.com/enterprise-privacy |
| **Lob** | Yes | Available in dashboard or contact sales |
| **Stripe** | Yes | Auto-accepted in Stripe's terms for EU |

---

## Photo Data Handling

### What We Store (Our DB)
```
✅ Cloudinary public_id (reference string, e.g., "user-uploads/abc123")
✅ Generated card Cloudinary public_id
✅ Order metadata (occasion, style, timestamp)
✅ User account info (email, name, hashed password)
✅ Recipient addresses (encrypted at rest)
✅ AI generation cost tracking

❌ NEVER the raw photo file
❌ NEVER photo pixel data
❌ NEVER biometric/facial data
❌ NEVER unencrypted addresses
```

### What Cloudinary Stores
```
📸 Original uploaded photo → AUTO-DELETED after 48 hours
🎴 Generated card image → Kept for order history (user can request deletion)
```

### What OpenAI Receives
```
🔗 Cloudinary URL of photo (for hybrid generation)
📝 Text prompt describing desired card
🎴 Returns generated image URL (temporary, ~1 hour)

OpenAI retention: Up to 30 days for abuse monitoring
OpenAI training: NEVER trains on API data by default
```

---

## GDPR Compliance Checklist

### Article 6: Lawful Basis for Processing
| Data | Lawful Basis | Notes |
|---|---|---|
| Account data | Contract performance | Necessary to provide the service |
| Photos | Explicit consent | Must be freely given, specific, informed |
| Addresses | Contract performance | Necessary to mail the card |
| Payment | Contract performance | Necessary to complete transaction |
| Analytics | Legitimate interest | Only aggregated, non-personal |

### Article 9: Special Categories (Biometric Data)
**Critical**: If your AI processes facial features from uploaded photos, this constitutes biometric data processing under GDPR Article 9. You MUST:

1. **Get explicit consent** — separate from general terms, specifically for facial processing
2. **Conduct DPIA** (Data Protection Impact Assessment) before launch
3. **Clear purpose limitation** — "We process your photo solely to generate a custom greeting card"
4. **No secondary use** — photos are NEVER used for model training, advertising, profiling

### Consent Flow (UI Requirements)
```
Upload Screen:
┌──────────────────────────────────────────────────┐
│ 📸 Upload Your Photo                              │
│                                                    │
│ Your photo will be:                                │
│ • Sent directly to Cloudinary (our image partner) │
│ • Used by OpenAI to generate your card design     │
│ • Automatically deleted within 48 hours           │
│ • NEVER used to train AI models                   │
│ • NEVER shared with third parties                 │
│                                                    │
│ ☐ I consent to the processing of my photo for     │
│   card generation as described above.              │
│                                                    │
│ [Learn more about how we handle your data]        │
│                                                    │
│ [Upload Photo]  [Use AI-Only Instead]             │
└──────────────────────────────────────────────────┘
```

---

## Data Retention Policy

| Data Type | Retention | Deletion Method |
|---|---|---|
| Uploaded photos | **48 hours** | Auto-delete via Cloudinary lifecycle |
| Generated card images | **12 months** or until user deletes | Cloudinary API delete |
| Order records | **7 years** (accounting requirements) | DB soft delete, then purge |
| User accounts | **Until deletion requested** | Full account deletion flow |
| Addresses | **Until order delivered + 30 days** | DB encrypted, then purged |
| Payment data | **Never stored** | Only Stripe payment_intent IDs |
| AI prompts | **30 days** (OpenAI side) | OpenAI auto-purges |

---

## User Rights Implementation

### Right to Access (Article 15)
```
GET /api/users/me/data-export
→ Returns JSON with all user data
→ Includes list of orders, addresses, card designs
→ Does NOT include deleted photos (already purged)
```

### Right to Deletion (Article 17)
```
DELETE /api/users/me
→ Triggers:
  1. Delete all Cloudinary assets tagged with user ID
  2. Anonymize order records (keep for accounting, remove PII)
  3. Delete address book entries
  4. Delete user account
  5. Send confirmation email
  6. Queue Lob data deletion request
```

### Right to Data Portability (Article 20)
```
GET /api/users/me/data-export?format=json
→ Machine-readable export of all user data
→ Includes generated card image URLs (Cloudinary signed URLs, time-limited)
```

---

## CCPA Requirements (California)

In addition to GDPR:
1. **"Do Not Sell" link** — required on website (even though we don't sell data)
2. **Opt-out mechanism** — honor "Do Not Sell My Personal Information" requests
3. **Disclosure** — list categories of personal information collected and purposes
4. **Deletion** — honor deletion requests within 45 days

---

## Privacy Policy Key Sections

Your privacy policy MUST include:

1. **What we collect**: Account data, uploaded photos (temporarily), addresses, payment references
2. **How we process photos**: Uploaded to Cloudinary, used by OpenAI for card generation, auto-deleted in 48 hours
3. **Third-party processors**: Cloudinary (image storage), OpenAI (AI generation), Lob (printing), Stripe (payments)
4. **No AI training**: "We never use your photos or data to train artificial intelligence models"
5. **Data retention periods**: Specific timeframes for each data type
6. **Your rights**: Access, correction, deletion, portability, objection
7. **Contact**: DPO email, physical address, supervisory authority info
8. **International transfers**: Standard Contractual Clauses for US-based processors

---

## Security Requirements

### Encryption
- **At rest**: All PII encrypted in database (addresses, names)
- **In transit**: TLS 1.2+ for all API calls (Cloudinary, OpenAI, Lob all enforce HTTPS)
- **Keys**: Store API keys in AWS Secrets Manager, never in code or env files in repos

### Access Control
- **Principle of least privilege**: Lambda functions only have access to specific resources
- **API authentication**: JWT tokens for user sessions, API key rotation every 90 days
- **Admin access**: MFA required, audit logged

### Incident Response
- **Breach notification**: 72 hours to supervisory authority (GDPR), 30 days to users
- **Logging**: CloudWatch logs for all API calls (redact PII from logs)
- **Monitoring**: Alert on unusual API patterns (mass downloads, bulk deletions)

---

## DPIA Template (Required Before Launch)

### 1. Description of Processing
- Users upload photos containing faces
- Photos are processed by AI to generate custom card designs
- Generated cards are printed and mailed

### 2. Necessity & Proportionality
- Photo processing is necessary to deliver the core service
- Minimal data collected (only what's needed for card generation)
- Auto-deletion after 48 hours limits exposure

### 3. Risks to Data Subjects
| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Photo data breach | Low | High | Cloudinary security, 48-hour auto-delete |
| AI misuse of facial data | Very Low | High | OpenAI no-training policy, DPA in place |
| Address data exposure | Low | Medium | Encryption at rest, access controls |
| Unauthorized card sending | Low | Low | User authentication, order confirmation |

### 4. Measures to Address Risks
- Photos never touch our servers (Cloudinary direct upload)
- 48-hour auto-deletion of uploaded photos
- DPAs with all processors
- Explicit consent for facial processing
- Right to deletion implemented
- Regular security audits

---

## v0.0.1 Scope

### Current Data Processors
| Processor | Data Shared | Purpose |
|---|---|---|
| **Google** (OAuth) | Email, name, profile photo | Authentication |
| **OpenAI** | User prompts, generated images | Moderation + generation |

### Not Yet Active
- **Cloudinary** — No image uploads yet
- **Lob** — No address data yet
- **Stripe** — No payment data yet
- **Anthropic** — Reserved for future AI features

### Current Data Handling
- **No database** — JWT sessions only, no persistent user data
- **No image storage** — Generated images returned as base64, not stored
- **Prompt data** — Sent to OpenAI for moderation/generation, not stored by us
- **Session data** — JWT tokens in HTTP-only cookies, expire per NextAuth defaults

### Future Additions
When each service is integrated, a Data Processing Agreement (DPA) must be established, and this document updated with the service's data handling specifics.

# 🖨️ Lob Print & Mail Integration

## Overview

Lob handles physical card printing and mailing. Their API accepts a PDF, routes it to the nearest printer in their distributed network, and mails it with local postage. You never touch a printer or stamp.

**Key Features**:
- Distributed print network (US-focused, global available)
- Intelligent routing to nearest printer
- Address verification API
- Tracking webhooks
- Full test mode (no actual printing)

---

## Setup

### 1. Create Account
```
https://dashboard.lob.com/register
→ Starts in Test environment automatically
→ Test mode is completely free (no card required)
→ Get API key: Settings → API Keys
```

### 2. Install SDK
```bash
npm install @lob/lob-typescript-sdk
# or for simpler usage:
npm install lob
```

### 3. Environment
```env
LOB_API_KEY=test_...          # Prefix: test_ or live_
LOB_WEBHOOK_SECRET=...        # For webhook verification
```

---

## Core Service

### `services/lob.ts`
```typescript
const Lob = require('lob')(process.env.LOB_API_KEY);

export interface PrintCardRequest {
  orderId: string;
  cardFrontUrl: string;      // PDF or image URL of card front
  cardInsideUrl: string;     // PDF or image URL of card inside
  recipientName: string;
  recipientAddress: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    zip: string;
    country: string;         // ISO 3166-1 alpha-2 (US, IN, GB)
  };
  senderName: string;
  senderAddress: {
    line1: string;
    city: string;
    state: string;
    zip: string;
    country: string;
  };
  message?: string;
}

export interface PrintCardResult {
  lobId: string;
  expectedDeliveryDate: string;
  trackingUrl?: string;
  status: string;
}

/**
 * Submit a card for printing and mailing via Lob.
 */
export async function submitPrintJob(
  request: PrintCardRequest
): Promise<PrintCardResult> {
  
  // Verify recipient address first
  const verification = await verifyAddress(request.recipientAddress);
  if (!verification.deliverable) {
    throw new Error(`Address not deliverable: ${verification.reason}`);
  }

  // Create the postcard/card via Lob
  const card = await Lob.postcards.create({
    description: `Order ${request.orderId}`,
    to: {
      name: request.recipientName,
      address_line1: verification.primaryLine,
      address_line2: verification.secondaryLine,
      address_city: verification.city,
      address_state: verification.state,
      address_zip: verification.zipCode,
      address_country: request.recipientAddress.country,
    },
    from: {
      name: request.senderName,
      address_line1: request.senderAddress.line1,
      address_city: request.senderAddress.city,
      address_state: request.senderAddress.state,
      address_zip: request.senderAddress.zip,
      address_country: request.senderAddress.country,
    },
    front: request.cardFrontUrl,   // URL to PDF/image
    back: request.cardInsideUrl,   // URL to PDF/image
    size: '6x9',                   // Standard card size
    mail_type: 'usps_first_class',
    metadata: {
      orderId: request.orderId,
    },
  });

  return {
    lobId: card.id,
    expectedDeliveryDate: card.expected_delivery_date,
    trackingUrl: card.tracking_events?.[0]?.tracking_url,
    status: card.status,
  };
}

/**
 * Verify a mailing address using Lob's address verification.
 * Important for reducing failed deliveries.
 */
export async function verifyAddress(address: PrintCardRequest['recipientAddress']) {
  try {
    // US address verification
    if (address.country === 'US') {
      const verification = await Lob.usVerifications.verify({
        primary_line: address.line1,
        secondary_line: address.line2 || '',
        city: address.city,
        state: address.state,
        zip_code: address.zip,
      });

      return {
        deliverable: verification.deliverability === 'deliverable' ||
                     verification.deliverability === 'deliverable_unnecessary_unit',
        reason: verification.deliverability,
        primaryLine: verification.primary_line,
        secondaryLine: verification.secondary_line || '',
        city: verification.components.city,
        state: verification.components.state,
        zipCode: verification.components.zip_code,
      };
    }

    // International address verification
    const verification = await Lob.intlVerifications.verify({
      primary_line: address.line1,
      secondary_line: address.line2 || '',
      city: address.city,
      state: address.state,
      postal_code: address.zip,
      country: address.country,
    });

    return {
      deliverable: verification.deliverability === 'deliverable',
      reason: verification.deliverability,
      primaryLine: verification.primary_line,
      secondaryLine: verification.secondary_line || '',
      city: verification.components?.city || address.city,
      state: verification.components?.state || address.state,
      zipCode: verification.components?.postal_code || address.zip,
    };
  } catch (error) {
    console.error('Address verification failed:', error);
    // Fail open during dev, fail closed in production
    return {
      deliverable: process.env.NODE_ENV !== 'production',
      reason: 'verification_error',
      primaryLine: address.line1,
      secondaryLine: address.line2 || '',
      city: address.city,
      state: address.state,
      zipCode: address.zip,
    };
  }
}
```

---

## PDF Generation for Print

### `utils/pdfGenerator.ts`
```typescript
import PDFDocument from 'pdfkit';
import { PassThrough } from 'stream';
import cloudinary from '../services/cloudinary';

/**
 * Generate a print-ready PDF for the card front.
 * 5x7 inches at 300 DPI.
 */
export async function generateCardFrontPdf(
  generatedImageUrl: string,
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: [360, 504],  // 5x7 inches at 72 DPI (PDF points)
      margin: 0,
    });

    const buffers: Buffer[] = [];
    doc.on('data', (chunk) => buffers.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(buffers)));
    doc.on('error', reject);

    // Full-bleed card front with generated image
    doc.image(generatedImageUrl, 0, 0, {
      width: 360,
      height: 504,
      fit: [360, 504],
      align: 'center',
      valign: 'center',
    });

    doc.end();
  });
}

/**
 * Generate card inside/back PDF with personal message.
 */
export async function generateCardInsidePdf(
  message: string,
  senderName: string,
  occasion: string,
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: [360, 504],
      margins: { top: 72, bottom: 72, left: 54, right: 54 },
    });

    const buffers: Buffer[] = [];
    doc.on('data', (chunk) => buffers.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(buffers)));
    doc.on('error', reject);

    // Decorative header line
    doc.moveTo(54, 60).lineTo(306, 60).stroke('#cccccc');

    // Personal message
    doc.font('Helvetica')
       .fontSize(14)
       .fillColor('#333333')
       .text(message, 54, 90, {
         width: 252,
         align: 'center',
         lineGap: 8,
       });

    // Sender name
    doc.moveDown(2)
       .fontSize(12)
       .fillColor('#666666')
       .text(`— ${senderName}`, { align: 'center' });

    // Footer: branding (small, subtle)
    doc.fontSize(7)
       .fillColor('#bbbbbb')
       .text('Created with CardAI', 54, 470, { align: 'center' });

    doc.end();
  });
}
```

---

## Webhook Handler

### `routes/webhooks.ts` (Lob events)
```typescript
/**
 * Handle Lob tracking webhooks.
 * Events: created, rendered, mailed, delivered, returned
 */
router.post('/webhooks/lob', async (req, res) => {
  const event = req.body;

  // Verify webhook signature (production)
  // Lob signs webhooks with the secret from dashboard

  const orderId = event.body?.metadata?.orderId;
  if (!orderId) {
    return res.status(200).send('OK'); // Ignore events without our metadata
  }

  switch (event.event_type?.id) {
    case 'postcard.created':
      await updateOrderStatus(orderId, 'print_submitted');
      break;

    case 'postcard.rendered_pdf':
      await updateOrderStatus(orderId, 'print_rendering');
      break;

    case 'postcard.mailed':
      await updateOrderStatus(orderId, 'mailed', {
        trackingNumber: event.body?.tracking_number,
        expectedDelivery: event.body?.expected_delivery_date,
      });
      // Notify user via email
      await sendMailedNotification(orderId);
      break;

    case 'postcard.delivered':
      await updateOrderStatus(orderId, 'delivered');
      break;

    case 'postcard.returned_to_sender':
      await updateOrderStatus(orderId, 'returned', {
        returnReason: event.body?.return_address_reason,
      });
      break;
  }

  res.status(200).send('OK');
});
```

---

## Card Sizes & Pricing (Lob)

| Product | Size | Cost (US domestic) |
|---|---|---|
| Postcard (4x6) | 4" × 6" | ~$0.63 + postage |
| Postcard (6x9) | 6" × 9" | ~$0.78 + postage |
| Postcard (6x11) | 6" × 11" | ~$0.83 + postage |
| Letter | 8.5" × 11" | ~$0.95 + postage |
| Self-mailer | Foldable | ~$1.10 + postage |

**US First Class postage**: ~$0.55-0.70 (included in Lob pricing)
**International**: Varies by destination, typically $1.50-3.00 additional

### For greeting cards specifically:
Use **6x9 postcard** format or explore Lob's **self-mailer** (folds to create card-like experience). For a premium folded card experience, consider Lob's letter product with custom envelope.

---

## Test Mode

Lob's test mode is completely free and simulates the full pipeline:
- Test API key prefix: `test_`
- Creates real responses with fake tracking
- Webhooks fire with test events
- No actual printing or mailing occurs
- Use test addresses from Lob docs for different scenarios

### Test Addresses
```typescript
// Deliverable address
const testAddress = {
  line1: '185 Berry St Suite 6100',
  city: 'San Francisco',
  state: 'CA',
  zip: '94107',
  country: 'US',
};

// Undeliverable (for testing error handling)
const undeliverable = {
  line1: 'UNDELIVERABLE',
  city: 'San Francisco',
  state: 'CA',
  zip: '94107',
  country: 'US',
};
```

---

## Important Notes

1. **Test mode is unlimited** — no costs until you switch to `live_` API key
2. **Address verification** is separate from mailing — verify addresses at checkout before charging
3. **PDF URLs must be publicly accessible** — use Cloudinary signed URLs or S3 pre-signed URLs
4. **Webhooks are essential** — don't poll for status; set up webhooks from day one
5. **International delivery** — Lob supports 200+ countries; the distributed network prints locally where possible

---

## v0.0.1 Note

Lob print and mail integration is deferred to a later phase. In MVP v0.0.1:
- No physical card printing or mailing
- Generated images are displayed digitally only
- No address verification or management

Lob integration is planned for v1.0.0 after the card editor, Cloudinary storage, and Stripe payment flows are established.

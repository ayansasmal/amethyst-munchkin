# ☁️ Cloudinary Integration Guide

## Overview

Cloudinary handles all image upload, storage, transformation, and delivery. User photos go directly from browser to Cloudinary — our backend only works with Cloudinary public IDs and URLs.

**Free Tier**: 25 credits/month (forever, no credit card needed)
- 1 credit = 1,000 transformations OR 1 GB storage OR 1 GB bandwidth
- Max image size: 10MB
- All features available including add-on free tiers

---

## Setup

### 1. Create Account
```
https://cloudinary.com/users/register_free
→ Sign up with GitHub (recommended)
→ No credit card required
→ Note your: cloud_name, api_key, api_secret
```

### 2. Install Dependencies
```bash
npm install cloudinary multer
npm install -D @types/multer
```

### 3. Environment Variables
```env
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=123456789012345
CLOUDINARY_API_SECRET=your-secret-here
```

---

## Backend Configuration

### `services/cloudinary.ts`
```typescript
import { v2 as cloudinary } from 'cloudinary';

// Configure once at app startup
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export default cloudinary;
```

---

## Client-Side: Direct Upload (Recommended)

### Why Direct Upload?
Photos go browser → Cloudinary directly. Our server never handles raw image data.
This is critical for privacy — we can truthfully say "photos never touch our servers."

### Generate Upload Signature (Backend)

```typescript
// routes/upload.ts
import { Router } from 'express';
import cloudinary from '../services/cloudinary';

const router = Router();

/**
 * Generate a signed upload preset for client-side direct upload.
 * Client uses this signature to upload directly to Cloudinary.
 */
router.get('/api/upload/signature', async (req, res) => {
  const timestamp = Math.round(new Date().getTime() / 1000);
  
  const params = {
    timestamp,
    folder: 'user-uploads',         // Organized folder
    upload_preset: 'card_photos',    // Created in Cloudinary dashboard
    transformation: 'c_limit,w_2000,h_2000,q_auto', // Auto-optimize on upload
    eager: 'c_thumb,g_face,w_400,h_400', // Pre-generate face thumbnail
    tags: `user_${req.user.id}`,     // Tag with user ID for cleanup
  };

  const signature = cloudinary.utils.api_sign_request(
    params,
    process.env.CLOUDINARY_API_SECRET!
  );

  res.json({
    signature,
    timestamp,
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    folder: params.folder,
    uploadPreset: params.upload_preset,
  });
});

export default router;
```

### Client-Side Upload Component (React)

```tsx
// components/upload/PhotoUploader.tsx
'use client';

import { useState, useCallback } from 'react';

interface UploadResult {
  public_id: string;
  secure_url: string;
  width: number;
  height: number;
  format: string;
  eager?: Array<{ secure_url: string }>;  // Face thumbnail
}

interface PhotoUploaderProps {
  onUploadComplete: (result: UploadResult) => void;
  maxFiles?: number;
}

export function PhotoUploader({ onUploadComplete, maxFiles = 5 }: PhotoUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const uploadToCloudinary = useCallback(async (file: File) => {
    setUploading(true);
    setProgress(0);

    try {
      // 1. Get signature from our backend
      const sigResponse = await fetch('/api/upload/signature');
      const sigData = await sigResponse.json();

      // 2. Upload directly to Cloudinary (NOT our server)
      const formData = new FormData();
      formData.append('file', file);
      formData.append('api_key', sigData.apiKey);
      formData.append('timestamp', sigData.timestamp.toString());
      formData.append('signature', sigData.signature);
      formData.append('folder', sigData.folder);
      formData.append('upload_preset', sigData.uploadPreset);

      const xhr = new XMLHttpRequest();
      xhr.open('POST', `https://api.cloudinary.com/v1_1/${sigData.cloudName}/image/upload`);
      
      // Track upload progress
      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) {
          setProgress(Math.round((e.loaded / e.total) * 100));
        }
      };

      const result = await new Promise<UploadResult>((resolve, reject) => {
        xhr.onload = () => {
          if (xhr.status === 200) {
            resolve(JSON.parse(xhr.responseText));
          } else {
            reject(new Error(`Upload failed: ${xhr.statusText}`));
          }
        };
        xhr.onerror = () => reject(new Error('Upload failed'));
        xhr.send(formData);
      });

      onUploadComplete(result);
      return result;
    } catch (error) {
      console.error('Upload error:', error);
      throw error;
    } finally {
      setUploading(false);
      setProgress(0);
    }
  }, [onUploadComplete]);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    
    // Validate
    for (const file of files.slice(0, maxFiles)) {
      if (file.size > 10 * 1024 * 1024) {
        alert('File too large. Max 10MB.');
        continue;
      }
      if (!file.type.startsWith('image/')) {
        alert('Only image files are supported.');
        continue;
      }
      await uploadToCloudinary(file);
    }
  };

  return (
    <div className="upload-container">
      <input
        type="file"
        accept="image/*"
        multiple={maxFiles > 1}
        onChange={handleFileSelect}
        disabled={uploading}
      />
      {uploading && (
        <div className="progress-bar">
          <div style={{ width: `${progress}%` }} />
          <span>{progress}% uploaded</span>
        </div>
      )}
    </div>
  );
}
```

---

## Backend: Image Transformation

### Face Detection & Extraction
```typescript
// services/cloudinaryTransform.ts
import cloudinary from './cloudinary';

/**
 * Get face detection data from an uploaded image.
 * Used to extract faces for hybrid AI card generation.
 */
export async function detectFaces(publicId: string) {
  const result = await cloudinary.api.resource(publicId, {
    faces: true,         // Return face coordinates
    image_metadata: true, // Return EXIF data
  });

  return {
    faces: result.faces,     // [[x, y, width, height], ...]
    width: result.width,
    height: result.height,
  };
}

/**
 * Generate a face-focused crop of an uploaded image.
 * Used as reference input for OpenAI image generation.
 */
export function getFaceCropUrl(publicId: string): string {
  return cloudinary.url(publicId, {
    transformation: [
      { gravity: 'face', crop: 'thumb', width: 512, height: 512 },
      { quality: 'auto', fetch_format: 'png' },
    ],
  });
}

/**
 * Generate optimized preview URL for card display.
 */
export function getPreviewUrl(publicId: string, width = 800): string {
  return cloudinary.url(publicId, {
    transformation: [
      { width, crop: 'limit' },
      { quality: 'auto', fetch_format: 'auto' },
    ],
  });
}
```

### Upload AI-Generated Card Image
```typescript
/**
 * Upload the AI-generated card image back to Cloudinary.
 * Stored in a separate folder from user uploads.
 */
export async function uploadGeneratedCard(
  imageUrl: string,  // URL from OpenAI response
  orderId: string,
): Promise<string> {
  const result = await cloudinary.uploader.upload(imageUrl, {
    folder: 'generated-cards',
    public_id: `card_${orderId}`,
    resource_type: 'image',
    tags: [`order_${orderId}`],
    // Keep generated cards longer than user uploads
    // (user uploads auto-delete via lifecycle policy)
  });

  return result.public_id;
}
```

---

## Asset Lifecycle & Auto-Cleanup

### Cloudinary Admin API: Delete After 48 Hours

```typescript
// workers/cleanup.ts
import cloudinary from '../services/cloudinary';

/**
 * Scheduled worker (runs hourly via CloudWatch).
 * Deletes user-uploaded photos older than 48 hours.
 * Generated card images are kept for order history.
 */
export async function cleanupExpiredUploads() {
  const twoDaysAgo = new Date();
  twoDaysAgo.setHours(twoDaysAgo.getHours() - 48);

  // Find user uploads older than 48 hours
  const result = await cloudinary.search
    .expression(`folder:user-uploads AND uploaded_at<${twoDaysAgo.toISOString()}`)
    .max_results(100)
    .execute();

  if (result.resources.length === 0) {
    console.log('No expired uploads to clean up.');
    return;
  }

  const publicIds = result.resources.map((r: any) => r.public_id);
  
  // Batch delete
  const deleteResult = await cloudinary.api.delete_resources(publicIds);
  console.log(`Deleted ${publicIds.length} expired uploads.`);
  
  return deleteResult;
}
```

---

## Cloudinary Dashboard Setup

### Upload Preset (create in Dashboard)
```
Settings → Upload → Upload Presets → Add Upload Preset

Name: card_photos
Signing mode: Signed
Folder: user-uploads

Incoming Transformations:
  - Limit size: w_2000, h_2000 (cap resolution for cost control)
  - Auto quality: q_auto

Eager Transformations:
  - Face thumbnail: c_thumb, g_face, w_400, h_400

Upload Control:
  - Allowed formats: jpg, png, webp, heic
  - Max file size: 10MB
```

### Notification Webhook (optional)
```
Settings → Upload → Notifications

URL: https://your-api.com/webhooks/cloudinary
Events: upload, delete
```

---

## Cost Estimation (Free Tier)

For MVP development phase:
| Activity | Credits Used |
|---|---|
| Upload 50 test images (~2MB each) | ~0.1 credit (storage) |
| 50 transformations (face detect, crop, optimize) | ~0.05 credits |
| Preview deliveries (~5MB total bandwidth) | ~0.005 credits |
| **Monthly total during dev** | **< 1 credit out of 25** |

**Verdict: Free tier is 25x more than you need for development.** Even early beta with ~100 users/month should stay within free tier if you implement auto-cleanup.

---

## Important Notes

1. **Never expose API Secret on client** — only use signed uploads with server-generated signatures
2. **EU Data Center available** — Enterprise plans can use EU/AP endpoints for GDPR data residency
3. **Face detection** is a free add-on — enable "Advanced Facial Attributes Detection" in add-ons
4. **Node.js SDK** is first-class — excellent TypeScript support, your core strength
5. **Startup program** — contact Cloudinary for potential discounts once past MVP

---

## v0.0.1 Note

Cloudinary integration is deferred to a later phase. In MVP v0.0.1:
- Generated images are returned as base64 data directly from OpenAI
- No persistent image storage — images exist only during the API response
- No upload widget or CDN transformation pipeline

When Cloudinary is added (target: v0.1.0), the flow will change to:
1. Generate image via OpenAI → receive base64
2. Upload to Cloudinary (server-side) → receive public_id and CDN URL
3. Return CDN URL to client instead of raw base64

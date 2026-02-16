# Changelog

All notable changes to Amethyst Munchkin will be documented in this file.

This changelog is auto-generated from [conventional commits](https://www.conventionalcommits.org) using [changelogen](https://github.com/unjs/changelogen).

## v0.0.1 (2026-02-16)

### Features

- **docs**: Added initial documentation for the project (10 docs covering architecture, integrations, privacy, API design, frontend guide, and development setup)
- **v0.0.1**: Initialize Next.js app with Google Auth and moderation pipeline
  - Next.js 16 with TypeScript, Tailwind CSS v4, App Router
  - NextAuth.js v5 with Google OAuth (JWT sessions)
  - Three-layer moderation pipeline (input text → generation safety → output vision)
  - API routes: `/api/moderate`, `/api/moderate-image`, `/api/generate`
  - Protected dashboard with middleware route guard
  - Version management scripts

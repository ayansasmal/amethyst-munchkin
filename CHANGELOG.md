# Changelog

All notable changes to Amethyst Munchkin will be documented in this file.

This changelog is auto-generated from [conventional commits](https://www.conventionalcommits.org) using [changelogen](https://github.com/unjs/changelogen).

## v0.0.9

[compare changes](https://github.com/ayansasmal/amethyst-munchkin/compare/v0.0.8...v0.0.9)

### 🚀 Enhancements

- **generation:** Add streaming image generation with art-directed prompts ([60295bb](https://github.com/ayansasmal/amethyst-munchkin/commit/60295bb))

### ❤️ Contributors

- Ayansasmal <ayandelhi@gmail.com>

## v0.0.8

[compare changes](https://github.com/ayansasmal/amethyst-munchkin/compare/v0.0.7...v0.0.8)

### 🚀 Enhancements

- **frontend:** Add premium sample card gallery with 3D folded cards ([9b054df](https://github.com/ayansasmal/amethyst-munchkin/commit/9b054df))

### ❤️ Contributors

- Ayansasmal <ayandelhi@gmail.com>

## v0.0.7

[compare changes](https://github.com/ayansasmal/amethyst-munchkin/compare/v0.0.6...v0.0.7)

### 📖 Documentation

- Format Moonpig competitive analysis and add missing points ([c9c8c52](https://github.com/ayansasmal/amethyst-munchkin/commit/c9c8c52))

### ❤️ Contributors

- Ayansasmal <ayandelhi@gmail.com>

## v0.0.6

[compare changes](https://github.com/ayansasmal/amethyst-munchkin/compare/v0.0.5...v0.0.6)

### 🏡 Chore

- Consolidate .vercel ignore pattern in .gitignore ([c50d11c](https://github.com/ayansasmal/amethyst-munchkin/commit/c50d11c))

### ❤️ Contributors

- Ayansasmal <ayandelhi@gmail.com>

## v0.0.5

[compare changes](https://github.com/ayansasmal/amethyst-munchkin/compare/v0.0.3...v0.0.5)

### 🚀 Enhancements

- **v0.0.1:** Initialize next.js app with google auth and moderation pipeline ([a33b9b7](https://github.com/ayansasmal/amethyst-munchkin/commit/a33b9b7))
- **frontend:** Build complete v0.0.1 frontend with dark mode fix ([73ef6d9](https://github.com/ayansasmal/amethyst-munchkin/commit/73ef6d9))

### 📦 Build

- Add husky, commitlint, lint-staged, and changelogen ([1358373](https://github.com/ayansasmal/amethyst-munchkin/commit/1358373))
- Integrate changelogen into pre-commit hook and clean up scripts ([60d797b](https://github.com/ayansasmal/amethyst-munchkin/commit/60d797b))

### ❤️ Contributors

- Ayansasmal <ayandelhi@gmail.com>

## v0.0.4

[compare changes](https://github.com/ayansasmal/amethyst-munchkin/compare/v0.0.3...v0.0.4)

### 🚀 Enhancements

- **v0.0.1:** Initialize next.js app with google auth and moderation pipeline ([a33b9b7](https://github.com/ayansasmal/amethyst-munchkin/commit/a33b9b7))

### 📦 Build

- Add husky, commitlint, lint-staged, and changelogen ([1358373](https://github.com/ayansasmal/amethyst-munchkin/commit/1358373))
- Integrate changelogen into pre-commit hook and clean up scripts ([60d797b](https://github.com/ayansasmal/amethyst-munchkin/commit/60d797b))

### ❤️ Contributors

- Ayansasmal <ayandelhi@gmail.com>

## v0.0.3


### 🚀 Enhancements

- **docs:** Added initial documentation for the project ([7af0608](https://github.com/ayansasmal/amethyst-munchkin/commit/7af0608))
- **v0.0.1:** Initialize next.js app with google auth and moderation pipeline ([a33b9b7](https://github.com/ayansasmal/amethyst-munchkin/commit/a33b9b7))

### 📦 Build

- Add husky, commitlint, lint-staged, and changelogen ([1358373](https://github.com/ayansasmal/amethyst-munchkin/commit/1358373))

### ❤️ Contributors

- Ayansasmal <ayandelhi@gmail.com>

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

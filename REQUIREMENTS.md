# Arch01 — Project Requirements & Architecture

## 1. Project Overview
Frontend-heavy architectural & interior design studio web application built with **React + TypeScript + Vite**. Designed to support rich scroll-based storytelling, editorial typography, architectural blueprint transitions, high-resolution photography, and ambient/inline video sequences—backed by a minimal database/storage layer.

## 2. Tech Stack
- **Core**: React 19, TypeScript, Vite
- **Routing**: `react-router-dom`
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`) + CSS custom properties (`src/index.css`)
- **Motion & Scroll**:
  - `lenis` for smooth scroll normalization
  - `gsap` (ScrollTrigger) for scroll-linked timelines, parallax, and blueprint-to-photo reveals
  - `framer-motion` for route transitions, layout animations, and micro-interactions
- **Icons**: `lucide-react`
- **Minimal Backend / Database / Media**: `@supabase/supabase-js` (optional; falls back cleanly to local typed data until configured)

## 3. Media Strategy (Photos & Videos)
- **Local Development Assets**: Place initial photos and compressed videos under `public/media/images/` and `public/media/videos/` (or reference CDN/Supabase Storage URLs via `MediaAsset`).
- **Images**: Prefer WebP/AVIF, explicit `width`/`height` or aspect-ratio containers to prevent CLS, `loading="lazy"` below the fold, and `loading="eager"` for hero assets.
- **Videos**:
  - Keep ambient/hero clips short and compressed (H.264 `.mp4` + optional `.webm`), muted, `playsInline`, with a matching `poster` image.
  - Use `preload="metadata"` for below-the-fold videos so initial page load stays fast.
- **Blueprints**: Author as crisp inline SVGs (`stroke-dasharray` / `stroke-dashoffset` animated via GSAP or Framer Motion).

## 4. Minimal Backend & Database Plan (Supabase)
When ready to connect a live backend:
1. **Storage Buckets**: `project-media` (public read, CDN-cached) for high-res photos and `.mp4`/`.webm` clips.
2. **Postgres Tables**:
   - `projects` (`id`, `slug`, `title`, `location`, `year`, `category`, `summary`, `hero_media`, `gallery`, `featured`, `sort_order`)
   - `journal_articles` (`id`, `slug`, `title`, `category`, `published_at`, `excerpt`, `content`, `cover_media`)
   - `enquiries` (`id`, `name`, `email`, `phone`, `project_type`, `location`, `budget_range`, `message`, `created_at`) — insert-only public RLS policy.

## 5. Folder Structure
```text
src/
├── components/
│   ├── layout/        # Navbar, Footer, SmoothScrollProvider
│   ├── media/         # MediaFrame (image + video), BlueprintOverlay
│   └── sections/      # Individual flow sections (added step by step)
├── data/              # Local typed mock/seed data
├── lib/               # Supabase client & animation helpers
├── pages/             # Route views (Home, ProjectDetail, Journal, Contact)
├── services/          # Data fetching & enquiry submission
└── types/             # Shared TypeScript interfaces
```

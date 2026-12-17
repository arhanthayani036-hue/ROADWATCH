# ROADWATCH — Civic Infrastructure & Public Safety PWA (Phase 1)

ROADWATCH is an AI-ready civic technology platform built with **React, TypeScript, Vite, Tailwind CSS, and Leaflet + OpenStreetMap**.

Phase 1 delivers a complete, responsive **frontend and local Demo Mode** with zero external API keys required. Live Supabase and Gemini Vision Edge Function integrations are intentionally deferred until later milestones.

## Features Implemented in Phase 1

1. **Landing Page (`/`)**: ROADWATCH branding, live demo KPIs, civic categories, and 3-step workflow overview.
2. **Citizen Authentication (`/login`, `/register`)**: Local demo registration/login plus one-click Demo Persona switching (**Citizen**, **Dept. Officer**, **Administrator**).
3. **Citizen Dashboard (`/dashboard`)**: Personal report counts, resolution tracking, and private status of missing-person/sighting submissions.
4. **Civic Issue Reporting (`/report`)**: Mobile/desktop photo upload with client-side `<canvas>` resize & EXIF stripping, simulated Gemini AI triage preview, OpenStreetMap pin picker + GPS locator, and `IndexedDB` offline draft queueing.
5. **Complaint Tracking & History (`/issues`, `/issues/:id`)**: Search, category/status filters, hazard confirmations (upvotes), and full chronological resolution timelines.
6. **Interactive Leaflet Map (`/map`)**: OpenStreetMap map with severity-coded SVG markers, layer toggles (Civic Issues & Verified Missing Alerts), and rich popups.
7. **Missing-Person Portal (`/missing`, `/missing/:id`, `/missing/report`)**: Strictly fictional demo records with safety disclaimers, admin-verification gating (unverified reports and sightings never appear publicly), and confidential sighting submission forms.
8. **Administrator Console (`/admin`)**: Missing-person verification queue, confidential sighting review (including private witness coordinates), civic department dispatch, and audit log.
9. **Department Officer Dashboard (`/officer`)**: Department-filtered work queue with inline status transitions (`Acknowledged` → `In Progress` → `Resolved`).
10. **Civic Analytics (`/analytics`)**: Live KPIs, category distribution bars, 7-day SVG intake trend, status funnel, and ward summary table.
11. **Responsive PWA Foundation**: Desktop Navy sidebar, mobile sticky header + slide-over drawer + bottom tab bar, Web App Manifest, and Workbox service worker (`vite-plugin-pwa`).

## Tech Stack

- **Frontend**: React 18, TypeScript, React Router, Tailwind CSS
- **Maps**: Leaflet + React-Leaflet + OpenStreetMap
- **Validation & Offline Storage**: Zod, `idb-keyval` (IndexedDB), `localStorage`
- **Build & PWA**: Vite, `vite-plugin-pwa`

## Local Development

```bash
npm install
npm run dev
```

To create a production build:

```bash
npm run build
npm run preview
```

## Security & Demo Mode Notes

- **No External APIs Connected**: `DemoDataService` and `MockGeminiAnalyzer` run 100% locally in the browser.
- **Fictional Records Only**: All missing-person profiles use synthetic placeholder names and SVG illustrations.
- **Client-Side EXIF Stripping**: Uploaded images are re-encoded via HTML5 Canvas before storage to strip embedded EXIF GPS/device metadata.

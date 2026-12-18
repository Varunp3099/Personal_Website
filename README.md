# Varun Santosh Purohit — AI & Data Science Portfolio & Admin CMS

A production-ready, fully responsive **AI & Data Science Personal Portfolio Website** (`/`) paired with a **separate Admin CMS Panel** (`/admin`), built using **The Neural Architect** dark design system.

## Tech Stack

- **React 18** + **Vite** + **TypeScript**
- **Tailwind CSS** (custom Midnight Navy / Electric Cyan / Neural Violet / Signal Lime design tokens)
- **Framer Motion** (respects `prefers-reduced-motion`)
- **Three.js** interactive 3D Neural Network Canvas (with automatic lightweight 2D HTML5 Canvas fallback)
- **React Router DOM** (`/` public portfolio, `/admin` CMS dashboard)
- **Lucide React** icons

## Quick Setup

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Accessing the Admin CMS (`/admin`)

- Click **Admin** in the navbar or navigate to `/admin`.
- **Default PIN:** `admin123` (editable inside **Admin → Site Content → Security**; persisted in `sessionStorage` for your active tab).
- Any edits made in `/admin` immediately update the live `/` portfolio through `PortfolioContext` + `localStorage`.
- Use **Export Data (JSON)** / **Import Data (JSON)** in **Admin → Overview** to back up or migrate your content.

## Contact Form & Inbox

- Validates sender name (min 2 chars), strict email regex (`^[^\s@]+@[^\s@]+\.[^\s@]{2,}$`), and message (min 10 chars) client-side with inline error messages (no OTP or CAPTCHA).
- Valid submissions appear immediately inside **Admin → Messages**, where you can mark read/unread, copy the sender's email, reply via pre-filled `mailto:`, or delete messages.

## Folder Structure

```text
public/images/             # Bespoke domain-specific SVG project cover artwork
src/
  types/portfolio.ts       # Clean TypeScript interfaces for all CMS entities
  data/
    seedData.ts            # Real candidate profile & 5 project case studies
    storage.ts             # Repository layer (swap to Supabase/Firebase/FastAPI later)
  context/
    PortfolioContext.tsx   # Centralized state & CRUD actions synced to localStorage
  utils/
    image.ts               # Client-side image compression (WebP/JPEG Data URL) & resume helper
  components/
    shared/                # Toast notifications & icon mappers
    portfolio/             # NeuralCanvas, Navbar, Hero, About, Skills, Projects, CaseStudyModal, Approach, Journey, Contact, Footer
    admin/                 # AdminPinGate, OverviewTab, SiteContentTab, ProjectsTab, SkillsTab, JourneyTab, MessagesTab
  pages/
    PortfolioPage.tsx      # Public portfolio route (/)
    AdminPage.tsx          # Dedicated Admin CMS route (/admin)
```

## Swapping to a Backend Later

All persistence goes through `src/data/storage.ts`. Replace `load` and `save` with calls to **Supabase**, **Firebase**, or **FastAPI** without rewriting UI components.

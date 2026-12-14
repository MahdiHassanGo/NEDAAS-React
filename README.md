# NEDAAS Frontend (`NEDAAS-React`)

Web application for the **NEDAAS Research Lab** (**Neural Engineering, Data Analytics & Applied Science**), built with **Next.js 16 (App Router) + TypeScript**, Tailwind CSS, and Firebase Authentication.

- **Live Website**: [https://www.nedaas.org](https://www.nedaas.org)
- **Frontend Repository**: [https://github.com/MahdiHassanGo/NEDAAS-React](https://github.com/MahdiHassanGo/NEDAAS-React)
- **Backend Repository**: [https://github.com/MahdiHassanGo/NEDAAS-backend](https://github.com/MahdiHassanGo/NEDAAS-backend)
- **Backend API Base URL**: [https://nedaas-backend-five.vercel.app](https://nedaas-backend-five.vercel.app)

---

## Features

- **Public Lab Showcase**: Research themes, team directory, founding members (`/founding-members`), searchable/filterable publications (`/publications` & `/publications/[id]`), and SEO (`sitemap.xml`, `robots.txt`, JSON-LD).
- **Role-Based Dashboards**: Protected portals for **Member**, **Lead**, **Advisor**, **Director**, and **Admin** (`/dashboard/*`) backed by Firebase Authentication (`idToken`) and backend RBAC.
- **Security Hardening**: Strict Content-Security-Policy (`connect-src` scoped to the backend API and Firebase), HSTS, `X-Frame-Options: DENY`, `safeUrl` `http(s)` URL validation, and `lucide-react` UI icons.

---

## Tech Stack

- **Framework**: Next.js 16.5 (App Router, Turbopack), React 19, TypeScript
- **Styling & UI**: Tailwind CSS, Framer Motion, Lucide React
- **Auth**: Firebase Authentication (`firebase/auth`)
- **Validation & Testing**: Zod, `tsc --noEmit`, ESLint 9 (`eslint-config-next`), Node `node:test`

---

## Local Development

```bash
cd frontend
npm install
```

Create `frontend/.env.local` with your Firebase client config and backend API URL:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
NEXT_PUBLIC_FIREBASE_APP_ID=your-app-id
NEXT_PUBLIC_API_BASE_URL=https://nedaas-backend-five.vercel.app
```

Run checks and development server:

```bash
npm run dev        # http://localhost:3000
npm run typecheck  # TypeScript check
npm run lint       # ESLint check
npm test           # Security & URL unit tests
npm run build      # Production build
```

---

## Project Structure

```text
NEDAAS-React/
├── AGENTS.md                   # Repo split rules (frontend -> NEDAAS-React, backend -> NEDAAS-backend)
├── frontend/                   # Next.js TypeScript application (Vercel Root Directory)
│   ├── src/
│   │   ├── app/                # App Router pages, metadata, icon.png, robots.ts, sitemap.ts
│   │   ├── components/         # Navbar, Layout, HomeClient, InitialLoader, ProtectedRoute, etc.
│   │   ├── context/            # AuthContext (Firebase client session)
│   │   └── lib/                # api.ts, firebase.ts, safeUrl.ts, validators.ts
│   ├── public/Images/          # Static lab & team images
│   ├── tests/                  # Unit tests (security.test.ts)
│   └── next.config.ts          # CSP headers, AVIF/WebP image optimization
└── README.md
```

---

## Deployment & Repository Split

- **Frontend (`NEDAAS-React`)** deploys directly to **Vercel** (`Root Directory: frontend`, Framework: `Next.js`) whenever pushed to `https://github.com/MahdiHassanGo/NEDAAS-React` (`main`).
- **Backend (`NEDAAS-backend`)** is maintained separately at `https://github.com/MahdiHassanGo/NEDAAS-backend` (`backend/` locally, ignored by `NEDAAS-React`) and deployed at `https://nedaas-backend-five.vercel.app`.

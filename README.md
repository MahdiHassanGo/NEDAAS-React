# NEDAAS Frontend (`NEDAAS-React`)

Web application for the **NEDAAS Research Lab** (**Neural Engineering, Data Analytics & Applied Science**), built with **Next.js 16 (App Router) + TypeScript**, Tailwind CSS, and Firebase Authentication.

- **Live Website**: [https://www.nedaas.org](https://www.nedaas.org)
- **Frontend Repository**: [https://github.com/MahdiHassanGo/NEDAAS-React](https://github.com/MahdiHassanGo/NEDAAS-React)
- **Backend Repository**: [https://github.com/MahdiHassanGo/NEDAAS-backend](https://github.com/MahdiHassanGo/NEDAAS-backend)
- **Backend API Base URL**: [https://nedaas-backend-five.vercel.app](https://nedaas-backend-five.vercel.app)

---

## Features

- **Public Lab Showcase**: Research themes, dynamic database-backed **Meet the Team** directory (`/`), **Founding Members** (`/founding-members` and `/founding-team`), quick bio popup (`MemberPopupModal`) with Google Scholar, LinkedIn, ResearchGate, ORCID, and Website links, individual **Researcher Profiles** (`/profile/[id]`), searchable/filterable **Publications** (`/publications` & `/publications/[id]`), light/dark theme toggle, and SEO (`sitemap.xml`, `robots.txt`, JSON-LD).
- **Central Profiles & Author Directory**: Researchers manage their own bio, portrait upload, Google Scholar ID/URL, ORCID, LinkedIn, ResearchGate, and public contact info (`ProfileEditor`) while **Account Email** remains Admin-managed (`readOnly`). Shared author records reuse saved Scholar profiles automatically across publications.
- **Role-Based Dashboards**: Protected portals for **Member**, **Lead**, **Advisor**, **Director**, and **Admin** (`/dashboard/*`) backed by Firebase Authentication (`idToken`) and role-based access control. Admin **Meet the Team** includes 1-click homepage visibility toggles (`Shown`/`Hidden`), section assignment, default lab team seeding & publication author backfill, and automatic duplicate account merge when assigning an existing user's email onto a profile.
- **Security Hardening**: Strict Content-Security-Policy (`connect-src` scoped to the backend API and Firebase), HSTS, `X-Frame-Options: DENY`, `safeUrl` / `safePhotoUrl` validation, Zod payload validation, and `lucide-react` UI icons.

---

## Tech Stack

- **Framework**: Next.js 16.5 (App Router, Turbopack), React 19, TypeScript
- **Styling & UI**: Tailwind CSS (light/dark themes), Framer Motion, Lucide React
- **Auth & Data**: Firebase Authentication (`firebase/auth`), Firebase Admin SDK, MongoDB / Mongoose
- **Validation & Testing**: Zod, `tsc --noEmit`, ESLint 9 (`eslint-config-next`), Node `node:test`

---

## Local Development

```bash
cd frontend
npm install
```

Create `frontend/.env.local` with your Firebase client config and backend API URL (for full SSR and Next API route support, also include `MONGODB_URI` and Firebase Admin credentials):

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
NEXT_PUBLIC_FIREBASE_APP_ID=your-app-id
NEXT_PUBLIC_API_BASE_URL=https://nedaas-backend-five.vercel.app

# Optional for direct SSR DB queries & Next.js /api/* routes
MONGODB_URI=your-mongodb-uri
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=your-service-account-email
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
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
│   ├── README.md               # Frontend development & route guide
│   ├── src/
│   │   ├── app/                # App Router pages (/founding-members, /profile/[id], /publications, /dashboard/*, /api/*, SEO)
│   │   ├── components/         # HomeClient, FoundingMembersView, MemberCard, MemberPopupModal, ProfileView, ProfileEditor, PublicationAuthorsEditor, ui/
│   │   ├── context/            # AuthContext, ThemeContext
│   │   ├── lib/                # api.ts, auth.ts, db.ts, firebase.ts, safeUrl.ts, teamDefaults.ts, teamDirectory.ts, validators.ts
│   │   └── models/             # Mongoose schemas (User, Author, Publication, Conference, DirectorCalendarEvent)
│   ├── public/Images/          # Static lab & team images
│   ├── tests/                  # Unit tests (security.test.ts)
│   └── next.config.ts          # CSP headers, env fallbacks, AVIF/WebP image optimization
└── README.md
```

---

## Deployment & Repository Split

- **Frontend (`NEDAAS-React`)** deploys directly to **Vercel** (`Root Directory: frontend`, Framework: `Next.js`) whenever pushed to `https://github.com/MahdiHassanGo/NEDAAS-React` (`main`).
- **Backend (`NEDAAS-backend`)** is maintained separately at `https://github.com/MahdiHassanGo/NEDAAS-backend` (`backend/` locally, ignored by `NEDAAS-React`) and deployed at `https://nedaas-backend-five.vercel.app`.

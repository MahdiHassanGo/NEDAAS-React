# NEDAAS Frontend (`frontend/`)

Next.js 16 (App Router) + TypeScript application for **NEDAAS Research Lab** (`https://www.nedaas.org`).

For overall repository architecture, backend split rules, and deployment details, see the root [README.md](../README.md).

## Commands

```bash
npm install
npm run dev        # Start local dev server at http://localhost:3000
npm run typecheck  # TypeScript check (tsc --noEmit)
npm run lint       # ESLint check
npm test           # Run unit tests (tests/security.test.ts)
npm run build      # Production build (Next.js Turbopack)
```

## Environment Variables (`frontend/.env.local`)

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
NEXT_PUBLIC_FIREBASE_APP_ID=your-app-id
NEXT_PUBLIC_API_BASE_URL=https://nedaas-backend-five.vercel.app

# Required for server-rendered team/publications queries and Next.js /api/* routes
MONGODB_URI=your-mongodb-uri
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=your-service-account-email
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

Note: `next.config.ts` falls back from `NEXT_PUBLIC_*` to legacy `VITE_*` variables when present and scopes CSP `connect-src` to `NEXT_PUBLIC_API_BASE_URL` (defaulting to `https://nedaas-backend-five.vercel.app`).

## Key Routes & Modules

- **Public Pages**: `/` (Hero, Research, Publications, dynamic **Meet the Team** with quick bio modal, Contact), `/founding-members`, `/founding-team`, `/publications`, `/publications/[id]`, `/profile/[id]`, `/login`
- **Role Dashboards**: `/dashboard/member`, `/dashboard/lead`, `/dashboard/advisor`, `/dashboard/director`, `/dashboard/admin` (team visibility toggles, section assignment, email mapping & duplicate account merge, publication review, author manager, conference manager)
- **Source Layout**:
  - `src/app/` — App Router pages, metadata/SEO, and `/api/*` handlers
  - `src/components/` — Page views (`HomeClient`, `FoundingMembersView`, `ProfileView`), cards/modals (`MemberCard`, `MemberPopupModal`, `PublicationCard`), editors (`ProfileEditor`, `PublicationAuthorsEditor`), and shared UI primitives (`src/components/ui/`)
  - `src/lib/` — API client (`api.ts`), team/author aggregation (`teamDefaults.ts`, `teamDirectory.ts`), URL/image sanitization (`safeUrl.ts`, `photoUpload.ts`), rate limiting, and Zod validators
  - `tests/security.test.ts` — URL/schema validation, API URL resolution, role formatting, and account merge update tests

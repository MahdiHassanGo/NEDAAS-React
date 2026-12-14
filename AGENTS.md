# Repository Routing Rules

This workspace holds two independent Git repositories:

1. **Frontend / Root (`NEDAAS-React`)**
   - Working path: repo root (`.`) and `frontend/`
   - Git remote (`origin`): `https://github.com/MahdiHassanGo/NEDAAS-React` (`main`)
   - Live site: `https://www.nedaas.org`
   - Never track, commit, or push `backend/` to `NEDAAS-React` (`backend/` is listed in `.gitignore`).

2. **Backend (`NEDAAS-backend`)**
   - Working path: `backend/` (has its own `.git` directory)
   - Git remote (`origin`): `https://github.com/MahdiHassanGo/NEDAAS-backend` (`main`)
   - Live API: `https://nedaas-backend-five.vercel.app`
   - Always commit and push backend changes from inside `backend/` to `https://github.com/MahdiHassanGo/NEDAAS-backend`.

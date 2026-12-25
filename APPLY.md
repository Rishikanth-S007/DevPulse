# DevPulse frontend: Review Queue (plain CSS)

Replaces the whole `frontend/` folder. Ant Design, Redux, axios, jspdf and react-router are gone; the app is React 19 + react-scripts only.

## 1. Replace the old frontend
From the repo root:
```bash
git rm -r -q frontend
unzip devpulse-frontend.zip          # creates frontend/
cd frontend
npm install --legacy-peer-deps
CI=true npm test -- --watchAll=false   # 21 tests
CI=true npm run build
```
Preview with no backend: `npm start`, then open `http://localhost:3000/?preview=1`.
Commit: `git add -A && git commit -m "Frontend: Review Queue redesign in plain CSS"`.

## 2. Backend on Render (demo)
Repo root `render.yaml` already deploys the API with the `demo` profile. In the Render dashboard set:
- `CORS_ALLOWED_ORIGINS` = `https://<your-devpulse>.vercel.app,https://rishikanth-s.vercel.app`
- `DEMO_PASSWORD` = any password you are happy to show publicly (it only unlocks sample data)
Deploy, then check `https://<service>.onrender.com/api/health` returns `{"demo":true,"status":"ok"}`.
The first request after idle takes about a minute; the frontend shows a "Waking the server" screen while it polls.

## 3. Frontend on Vercel
Import the repo, set Root Directory to `frontend`, framework Create React App. Environment variables (Production):
- `REACT_APP_API_BASE_URL` = `https://<service>.onrender.com/api`
- `REACT_APP_DEMO_PASSWORD` = the same `DEMO_PASSWORD` (enables the one-click "Enter as manager / developer" buttons)
Then update `CORS_ALLOWED_ORIGINS` on Render with the real Vercel URL if it differs.

## 4. Check
- `https://<vercel>/?preview=1` shows the queue with a "Sample data" tag and no sign-in; the merge and reject cycle runs by itself and stops on your first click.
- `https://<vercel>/` wakes the server, then offers demo sign-in.
- `curl -sI https://<vercel>/ | grep -i content-security-policy` shows `frame-ancestors 'self' https://rishikanth-s.vercel.app`.
- Developer view: sign in as `demo.dev`. Merge and Reject buttons must be absent, and a manager-only call returns 403.

## Notes
- Keys in the queue: j/k move, m merges, x twice rejects (manager and admin only).
- Timestamps from the API have no timezone; the UI reads them as UTC (correct on Render). A local MySQL server in another zone will show a small offset.
- The old Reports page was dropped: the backend returns three fixed sentences. The Team page shows the real score formula instead.
- Roles: self-registered users are developers only; there is no way to pick a role in the UI.

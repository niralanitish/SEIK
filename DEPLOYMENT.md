# Render + Supabase deployment settings

This project is prepared for deployment but is not deployed by these changes.

## Backend: Render Free Web Service

- Root directory: leave blank (repository root)
- Build command: `pip install -r backend/requirements.txt`
- Start command: `uvicorn backend.app.main:app --host 0.0.0.0 --port $PORT`
- Health check path: `/`

Environment variables:

- `DATABASE_URL`: Supabase PostgreSQL connection URI (keep it secret)
- `DEMO_MODE`: `true` or `false`
- `CORS_ORIGINS`: deployed frontend origin, for example `https://your-site.onrender.com`
- `BACKEND_URL`: deployed backend origin, for example `https://your-api.onrender.com`

The application creates missing tables on startup with SQLAlchemy `create_all`.
It never drops or resets existing tables. Local development defaults to
`sqlite:///./seik.db`; production data starts fresh in Supabase.

Generated PDFs are derived from inspection data. Render may discard generated
files during restarts, so a missing PDF is regenerated from PostgreSQL data when
it is downloaded.

## Frontend: Render Free Static Site

- Root directory: `frontend`
- Build command: `npm ci && npm run build`
- Publish directory: `dist`

Environment variable:

- `VITE_API_BASE_URL`: deployed backend origin, for example `https://your-api.onrender.com`

Add a rewrite rule from `/*` to `/index.html` with action `Rewrite` so React
Router routes work when opened directly.

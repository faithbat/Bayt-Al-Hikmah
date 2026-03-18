# بيت الحكمة — Bayt al-Hikmah (Next.js)

Islamic Knowledge Graph · Wikipedia · AI Assistant

## Stack

| Layer | Tech |
|---|---|
| Framework | Next.js 14 (App Router) |
| Styling | Tailwind CSS |
| Graph | D3.js v7 |
| Map | Leaflet + react-leaflet |
| State | Zustand |
| Database | Supabase (Postgres) |
| AI | llama.cpp via `/api/chat` server route |

## Project Structure

```
app/
├── layout.tsx              # Root HTML shell (Server Component)
├── page.tsx                # Home → renders AppShell
├── globals.css
├── scholar/[id]/page.tsx   # Dynamic wiki route (SSR)
└── api/
    └── chat/route.ts       # LLM proxy (POST=stream, GET=health)

src/
├── components/
│   ├── AppShell.tsx        # Client root: dark mode + data load
│   ├── GraphPage.tsx       # View switcher + chat panel
│   ├── graph/
│   │   ├── KnowledgeGraph.tsx
│   │   └── TimelineSlider.tsx
│   ├── scholar/
│   │   ├── ScholarPanel.tsx
│   │   ├── ScholarWikiClient.tsx
│   │   └── ScholarForm.tsx
│   ├── map/GeoMap.tsx
│   ├── llm/LLMChat.tsx
│   ├── wiki/WikiIndexPage.tsx
│   └── ui/Navbar.tsx
├── lib/
│   ├── supabase.ts         # Browser Supabase client
│   ├── supabase-server.ts  # Server-only Supabase client
│   └── llm.ts              # Calls /api/chat
├── store/graphStore.ts     # Zustand global state
├── types/index.ts
└── data/demo.ts            # Bundled demo data (no Supabase needed)
```

## Quick Start

### 1. Install

```bash
npm install
```

### 2. Supabase setup

1. Create project at supabase.com
2. SQL Editor → paste `supabase/migrations/001_initial_schema.sql` → Run
3. Settings → API → copy Project URL + anon key

### 3. Environment variables

```bash
cp .env.example .env.local
```

Edit `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...

# Server-only — NOT exposed to browser
LLM_BASE_URL=http://localhost:8080
LLM_MODEL=local-model
```

### 4. Start llama.cpp (optional)

```bash
./llama-server -m models/mistral-7b-instruct.Q4_K_M.gguf --port 8080 --n-gpu-layers 35
```

### 5. Run

```bash
npm run dev
# → http://localhost:3000
```

## Key differences from the Vite version

| Vite version | Next.js version |
|---|---|
| `react-router-dom` | File-based routing (`app/` folder) |
| `VITE_` env prefix | `NEXT_PUBLIC_` for browser, plain for server |
| Browser calls llama.cpp directly | `/api/chat` route proxies on server |
| No SSR | Scholar wiki pages server-rendered (good for SEO) |
| `next/dynamic` not needed | `dynamic(() => import(...), { ssr: false })` for D3/Leaflet |
| Single `tsconfig.json` | Single `tsconfig.json` (no split needed) |

## Deployment

```bash
# Vercel (recommended — zero config)
npx vercel

# Or build and run manually
npm run build
npm start
```

Add the same env vars to your Vercel project settings.
For llama.cpp in production, deploy it separately and set `LLM_BASE_URL` to its URL.

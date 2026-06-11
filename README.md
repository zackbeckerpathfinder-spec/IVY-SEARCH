# IVY SEARCH

Search vintage Ivy Style and Japanese workwear across eBay, Depop, Poshmark, Etsy, and Mercari in real time.

## Architecture

```
IVY-SEARCH/
├── backend/          Node.js/Express API
│   ├── server.js
│   ├── routes/search.js
│   ├── services/     Platform integrations + seed data
│   ├── utils/        Brand filter, cache, logger
│   └── data/brands.json
└── frontend/         React app
    ├── src/
    │   ├── App.js
    │   ├── components/
    │   ├── hooks/
    │   └── utils/
    └── public/
```

## Quick Start (Development)

### Backend

```bash
cd backend
cp .env.example .env        # then fill in credentials (or leave USE_SEED_DATA=true)
npm install
npm run dev                 # runs on :3001
```

### Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm start                   # runs on :3000, proxies /api to :3001
```

Open http://localhost:3000 — seed data loads immediately, no credentials required.

## API Setup

### 1. eBay (Primary — strongly recommended)

1. Register at https://developer.ebay.com
2. Create app → Production credentials
3. Copy **App ID** and **Client Secret** (OAuth)
4. Add to `.env`:
   ```
   EBAY_APP_ID=your-app-id
   EBAY_CLIENT_SECRET=your-client-secret
   ```

eBay uses OAuth client credentials flow — the backend auto-fetches and renews tokens.

### 2. Apify (Depop, Poshmark, Mercari)

1. Register at https://apify.com
2. Settings → Integrations → API Token
3. Add to `.env`:
   ```
   APIFY_TOKEN=apify_api_xxxx
   ```

The backend uses Apify's `run-sync-get-dataset-items` endpoint which runs and returns results in one call (up to 30s timeout). Free tier includes ~$5/month of compute — sufficient for moderate usage.

**Default actors used:**
- `apify/depop-scraper`
- `apify/poshmark-scraper`
- `apify/mercari-scraper`

If these actor IDs are stale, find current actors at https://apify.com/store and update `.env`.

### 3. Etsy

1. Register at https://www.etsy.com/developers
2. Create app → get API Key (v3)
3. Add to `.env`:
   ```
   ETSY_API_KEY=your-etsy-key
   ```

## Brand Whitelist

`backend/data/brands.json` contains:
- **`whitelist`**: Each brand with `canonical` name, `aliases` array (for fuzzy matching), and `category` (`ivy`|`japanese`|`workwear`|`luxury`|`denim`)
- **`excludeKeywords`**: Strings that disqualify a listing (fast fashion, mall brands)
- **`itemTypes`**: Keywords per item type for filtering

To add a brand, append to `whitelist`:
```json
{
  "canonical": "Brand Name",
  "aliases": ["brand name", "bn", "brand"],
  "category": "ivy"
}
```

Users can toggle "Show all brands" to bypass the whitelist entirely.

## API Endpoints

```
GET /api/search
  ?q=           keyword search
  &brand=       brand name (fuzzy matched to whitelist)
  &condition=   comma-separated (Good,Excellent,NWT...)
  &type=        comma-separated (Denim,Shirting,Knits...)
  &platform=    comma-separated (ebay,depop,poshmark,etsy,mercari)
  &sort=        newest|price_asc|price_desc|relevance|condition|most_liked
  &limit=       12|24|50 (default 24)
  &priceMin=    number
  &priceMax=    number
  &showAll=     true|false (bypass whitelist)
  &seed=        true (use seed data, bypasses live APIs)

GET /api/search/brands?q=   brand autocomplete suggestions

GET /api/search/status      platform configuration status

GET /health                 server health check
```

## Frontend Features

- **Search-first UI** — autocomplete for brands and item types
- **URL-encoded state** — every filter combo is shareable: copy the URL, send it, recipient gets exact same search
- **localStorage bookmarks** — save searches without an account; persists across browser sessions
- **Filter panel** — brand text input, condition/type/platform checkboxes, price range inputs, size selector (alpha or waist×inseam)
- **Platform status** — failed platforms show inline warning; search continues with remaining platforms
- **Responsive** — mobile-friendly collapsible filters, touch-optimized

## Deployment

### Frontend → Vercel

```bash
cd frontend
npm run build
# deploy dist/ to Vercel
# Set REACT_APP_API_URL=https://your-backend.onrender.com
```

Or connect GitHub repo to Vercel → auto-deploys on push.

### Backend → Render / Railway

**Render:**
Uses `render.yaml` in `backend/`. Add environment variables in Render dashboard.

**Railway:**
```bash
cd backend
railway init
railway up
# Set env vars via Railway dashboard
```

Set `FRONTEND_URL` in backend `.env` to your Vercel URL for CORS.

## Caching

- Results cached 10 minutes per unique query+filter combo
- Cache bypassed when `seed=true`
- Different filter combinations never share cache
- Cache stats available at `/api/search/status`

## Seed Data

16 seed listings covering all 5 platforms — useful for development and demos without API credentials. Toggle with `USE_SEED_DATA=true` in backend `.env` or `seed=true` query param. Brands include: Brooks Brothers, Iron Heart, L.L. Bean, Filson, Red Wing, Ralph Lauren, Barbour, Engineered Garments, Kapital, J. Press, Levi's Vintage, Pendleton, Alden, BEAMS PLUS, The Real McCoy's.

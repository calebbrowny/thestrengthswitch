# TheStrengthSwitch

OpenLifter extended with realtime cloud sync, a mobile judge PWA, OBS overlays for live streaming, and a public scoreboard.

Built on [OpenLifter](https://github.com/theopenpowerlifting/openlifter) (AGPL-3.0).

---

## What It Is

**TheStrengthSwitch** adds to OpenLifter:

| Feature | Description |
|---------|-------------|
| **Supabase realtime sync** | Competition state lives in the cloud — all views update instantly |
| **Mobile Judge PWA** | Judges open a URL on their phones and tap WHITE / RED / BLUE |
| **OBS Overlay Sources** | Browser sources for live streaming (attempt display, scoreboard, results) |
| **Public Scoreboard** | Read-only live view for athletes and spectators |
| **Director Control Panel** | Operator view with clock, judge panel, flight table, and all control links |

The existing OpenLifter meet setup and lifter entry UI is fully preserved.

---

## Local Dev Setup

```bash
git clone <repo-url>
cd thestrengthswitch
yarn install
# Create .env.local with your Supabase credentials:
echo "VITE_SUPABASE_URL=your_url_here" >> .env.local
echo "VITE_SUPABASE_ANON_KEY=your_key_here" >> .env.local
echo "VITE_ROUTER_BASENAME=/" >> .env.local
yarn dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Supabase Setup

1. Create a free project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** → paste the contents of `supabase/schema.sql` → Run
3. Copy your **Project URL** and **anon public key** from Project Settings → API
4. Add them to `.env.local`:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
VITE_ROUTER_BASENAME=/
```

---

## Netlify Deploy

**Option 1 — Connect GitHub:**
1. Push this repo to GitHub
2. In Netlify: New site → Import from Git → select repo
3. Build command: `yarn build`, publish directory: `dist`
4. Add environment variables (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, VITE_ROUTER_BASENAME)

**Option 2 — Drag & drop:**
```bash
yarn build
# Drag the dist/ folder to Netlify's deploy page
```

---

## Day-of Workflow

1. **Create meet** — Use OpenLifter's existing meet setup (existing UI at `/meet-setup`)
2. **Add lifters** — Use the registration page (`/registration`)
3. **Go to Director** — Navigate to `/meet/<meetId>/director`
4. **Share judge links** — Copy the judge URLs from the Director panel's "Judge Links" section
5. **Add OBS sources** — Copy overlay URLs from "OBS Overlay Links" section
6. **Go Live** — Click "GO LIVE" in the Director panel

---

## OBS Setup Guide

| Overlay | URL | Recommended Size |
|---------|-----|-----------------|
| Attempt lower-third | `/overlay/<meetId>/attempt` | 1920×200 |
| Scoreboard | `/overlay/<meetId>/scoreboard` | 1920×1080 |
| Final Results | `/overlay/<meetId>/results` | 1920×1080 |

In OBS:
1. Add a **Browser Source**
2. Paste the overlay URL
3. Check **"Shutdown source when not visible"** and **"Refresh browser when scene becomes active"**
4. In Browser Source properties → **Custom CSS**: `body { background: transparent !important; }`

**URL parameters for the attempt overlay:**
- `?show_plates=false` — hide plate visualiser
- `?show_clock=false` — hide countdown clock
- `?accent=white|blue|green|amber` — weight colour (default: amber)

---

## Judge Links

From the Director panel → expand **Judge Links** section:

| Position | URL |
|----------|-----|
| Left judge | `https://yourdomain.com/judge/<meetId>/left` |
| Center judge | `https://yourdomain.com/judge/<meetId>/center` |
| Right judge | `https://yourdomain.com/judge/<meetId>/right` |

Send these URLs to judges before the meet. They work on any phone browser. Add to home screen for full-screen PWA mode.

---

## Routes

| Path | Description |
|------|-------------|
| `/` | OpenLifter home |
| `/meet-setup` | Meet configuration |
| `/registration` | Lifter registration |
| `/weigh-ins` | Weigh-in management |
| `/lifting` | Lifting session view |
| `/results` | Results page |
| `/meet/:meetId/director` | Director control panel |
| `/meet/:meetId/scoreboard` | Public live scoreboard |
| `/judge/:meetId/:position` | Judge PWA (left/center/right) |
| `/overlay/:meetId/attempt` | OBS lower-third |
| `/overlay/:meetId/scoreboard` | OBS TV scoreboard |
| `/overlay/:meetId/results` | OBS results podium |

---

## License

AGPL-3.0-or-later — inherited from OpenLifter.

TheStrengthSwitch additions © 2024. Same license applies.

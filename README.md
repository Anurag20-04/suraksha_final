# 🛡️ SURAKSHA — Women Safety App

> Built in hackathon style. Everything actually works.

A mobile-first PWA for women's safety — emergency SOS, live audio recording uploaded to cloud, Leaflet map with risk zones, safe route comparison, safe walk timer, fake call screen, and anonymous incident reporting.

---

## Screens

```
┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
│  🛡️ SURAKSHA    │  │ 🚨 EMERGENCY    │  │  🗺️ Map         │
│                 │  │  ACTIVE         │  │                 │
│ ● ACTIVE        │  │                 │  │  [Dark Leaflet  │
│   PROTECTION    │  │   Help is       │  │   map with      │
│                 │  │   on the way    │  │   coloured      │
│  [SOS BUTTON]   │  │                 │  │   risk zones]   │
│  hold 1 second  │  │   04:32 timer   │  │                 │
│                 │  │                 │  │ 🟢 Safe         │
│ 🚔 100 Police   │  │ 🎙 Recording    │  │ 🟡 Moderate     │
│ 🚑 102 Ambul.   │  │ 📍 Location     │  │ 🔴 High Risk    │
│ 📞 1091 Help    │  │ 📢 3 notified   │  │                 │
│                 │  │                 │  │ [Route cards    │
│ 🗺 Risk Map     │  │ 💬 WhatsApp     │  │  ranked safe]   │
│ 🧭 Safe Route   │  │ 📱 SMS link     │  │                 │
│ 🚶 SafeWalk     │  │                 │  │ Tap map →       │
│                 │  │ ✅ I'm Safe     │  │ report incident │
└─────────────────┘  └─────────────────┘  └─────────────────┘

┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
│  🚶 SafeWalk    │  │  📱 Fake Call   │  │  👤 Profile     │
│                 │  │                 │  │                 │
│ Set a timer for │  │  INCOMING CALL  │  │  Login / Sign   │
│ your walk home. │  │                 │  │  up to add      │
│ If you don't    │  │      👩         │  │  personal       │
│ check in, SOS   │  │    Mom          │  │  contacts.      │
│ triggers auto.  │  │    Mobile       │  │                 │
│                 │  │                 │  │  My Guardians:  │
│  [  10:00  ]    │  │  [📵] [📞]     │  │  + Mom          │
│  circular timer │  │  Decline Answer │  │  + Sister       │
│                 │  │                 │  │                 │
│ ✅ I'm Safe     │  │ Rings via Web   │  │  🎙 My          │
│                 │  │ Audio API.      │  │  Recordings     │
│ Cancel walk     │  │ Press End to    │  │  (Cloudinary)   │
│                 │  │ go back.        │  │                 │
└─────────────────┘  └─────────────────┘  └─────────────────┘
```

---

## What actually works

| Feature | How |
|---------|-----|
| **SOS — no login** | `POST /api/alerts` with `optionalAuth` — works without account |
| **Audio recording** | `MediaRecorder` → webm blob → `POST /api/recordings/upload` → Cloudinary |
| **Live location** | `navigator.geolocation` every 15s → `PATCH /api/alerts/:id/location` + Socket.IO |
| **Shake to SOS** | `DeviceMotionEvent` — 3 shakes in 1.5s triggers full flow |
| **Safe Walk** | Countdown timer; auto-triggers SOS if you don't check in |
| **Fake call** | Web Audio API rings, realistic call UI, goes back on End |
| **Risk map** | Leaflet + CartoDB dark tiles (free, no API key) + zone circles |
| **Safe routes** | 3 routes ranked by risk score, highlight on map tap |
| **Report zone** | Anonymous `POST /api/reports` from map tap |
| **Share location** | Generates Google Maps link → WhatsApp / SMS / clipboard |
| **Screen wake lock** | `navigator.wakeLock` keeps screen on during emergency |
| **PWA** | `manifest.json` — installable on Android homescreen |

---

## Tech stack

| Layer | Tech |
|-------|------|
| Frontend | React 18, React Router 6, React-Leaflet |
| Map tiles | CartoDB Dark Matter (free, no API key needed) |
| Backend | Node.js 18, Express 4, Socket.IO |
| Database | MongoDB (Mongoose) |
| Auth | JWT 30-day, bcrypt, optionalAuth for SOS |
| Cloud storage | Cloudinary (free 25 GB) |
| Real-time | Socket.IO rooms per alert |
| Deploy | Vercel (frontend) + Render (backend) |

---

## Local setup

### Requirements
- Node.js 18+
- MongoDB Atlas account (free M0 tier)
- Cloudinary account (free tier — no credit card)

### 1. Install

```bash
git clone https://github.com/yourname/suraksha
cd suraksha
bash setup.sh
```

### 2. Configure `backend/.env`

```env
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/suraksha
JWT_SECRET=any_long_random_string_here
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=123456789012345
CLOUDINARY_API_SECRET=abcdefghijklmnop
CLIENT_URL=http://localhost:3000
```

**Get Cloudinary free:**
- Sign up at cloudinary.com
- Dashboard → copy Cloud Name, API Key, API Secret

**Get MongoDB free:**
- atlas.mongodb.com → New Project → Create Free Cluster
- Database Access → Add user
- Network Access → Allow 0.0.0.0/0
- Clusters → Connect → Drivers → copy URI

### 3. Run

```bash
# Terminal 1
cd backend && npm run dev

# Terminal 2
cd frontend && npm start
```

Open http://localhost:3000

---

## Deploy to Vercel + Render (free, ~10 minutes)

### Backend → Render

1. Push to GitHub
2. render.com → **New Web Service** → Connect repo
3. Settings:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
   - **Region:** Singapore (closest to India)
4. **Environment Variables** — add all from `backend/.env`
5. Deploy → copy URL e.g. `https://suraksha-api.onrender.com`

### Frontend → Vercel

1. vercel.com → **New Project** → Import same repo
2. Settings:
   - **Root Directory:** `frontend`
   - **Framework:** Create React App
3. **Environment Variables:**
   ```
   REACT_APP_API=https://suraksha-api.onrender.com/api
   REACT_APP_SOCKET=https://suraksha-api.onrender.com
   ```
4. Deploy → share the URL

### Update CORS

Back in Render dashboard → Environment:
```
CLIENT_URL=https://your-app.vercel.app
```

---

## API reference

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | None | Create account |
| POST | `/api/auth/login` | None | Login → JWT |
| GET | `/api/auth/me` | Required | Get profile |
| PATCH | `/api/auth/me` | Required | Update profile |
| **POST** | **`/api/alerts`** | **Optional** | **Trigger SOS** |
| PATCH | `/api/alerts/:id/location` | None | Push live location |
| PATCH | `/api/alerts/:id/resolve` | None | Resolve/cancel alert |
| GET | `/api/alerts/mine` | Required | Alert history |
| POST | `/api/recordings/upload` | Optional | Upload audio to Cloudinary |
| GET | `/api/recordings/mine` | Required | My recordings |
| GET | `/api/contacts` | Required | Get guardians |
| POST | `/api/contacts` | Required | Add guardian |
| DELETE | `/api/contacts/:id` | Required | Remove guardian |
| GET | `/api/zones` | None | All risk zones |
| POST | `/api/reports` | Optional | Submit incident report |
| GET | `/api/health` | None | Health check |

---

## Emergency flow (step by step)

```
User holds SOS button 900ms
         ↓
navigator.vibrate([200,100,200,100,500])
         ↓
navigator.geolocation.getCurrentPosition()
         ↓
POST /api/alerts  ← works without login
{ lat, lng }      ← India centre fallback if GPS fails
         ↓
Backend creates Alert doc in MongoDB
Attaches notified[] = [Police, Ambulance, Helpline, + guardians]
         ↓
Socket.IO: socket.emit('join-room', alertId)
         ↓
navigator.mediaDevices.getUserMedia({ audio: true })
MediaRecorder starts collecting 1s chunks
         ↓
Every 15s: PATCH /api/alerts/:id/location
           socket.emit('location-ping', { lat, lng })
         ↓
User taps "I'm Safe"
         ↓
MediaRecorder.stop() → Blob assembled
POST /api/recordings/upload (multipart)
Cloudinary stores .webm file
URL saved back to Alert.recordingUrl
         ↓
PATCH /api/alerts/:id/resolve { status: 'resolved' }
         ↓
Navigate back to Home
```

---

## Colour rationale

| Colour | Hex | Why |
|--------|-----|-----|
| Base BG | `#1a0a1e` | Warm dark plum — personal, safe, not cold "government" navy |
| Brand pink | `#f43f75` | Empowering, warm, feminine strength — not pastel (infantilising) |
| Emergency red | `#dc2626` | Used ONLY on emergency screen — danger signal |
| Safe green | `#22c55e` | Universal safety / confirmed |
| Warning amber | `#f59e0b` | Moderate risk — draw attention without alarm |
| Text | `#f0e6f0` | Warm white — softer than pure white on dark plum |

---

## India emergency numbers

| Service | Number |
|---------|--------|
| Police | **100** |
| Ambulance | **102** |
| Women Helpline (24×7) | **1091** |
| National Emergency | **112** |
| Disaster Management | **108** |

---

## Hackathon checklist

- [x] Works without login (SOS, map, zones)
- [x] Works offline (shows emergency screen, falls back gracefully)
- [x] Audio recorded and uploaded to cloud
- [x] Live location via Socket.IO
- [x] Shake to trigger SOS
- [x] Safe walk auto-SOS timer
- [x] Fake call for discreet escape
- [x] Anonymous incident reporting
- [x] Share location via WhatsApp/SMS
- [x] Leaflet map (no API key needed)
- [x] JWT auth with 30-day expiry
- [x] PWA manifest (installable)
- [x] One-command setup (`bash setup.sh`)
- [x] One-click deploy (Vercel + Render)

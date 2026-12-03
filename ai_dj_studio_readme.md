# 🎧 AI DJ Studio — Real-Time Collaborative Audio & Soundclash Lounge

A full-stack, real-time collaborative music lounge and interactive DJ booth where listeners join shared rooms, stream synchronized cloud audio with timestamped DJ callouts, and vote in live **Soundclash** battles to dynamically shape the upcoming queue.

---

## ✨ Key Features

- **Real-Time Collaborative Lounges:** Create or join rooms via unique 6-character lounge codes with live participant presence tracking (`Socket.io`).
- **Synchronized Audio Playback & Auto-Segues:** HTML5 `<audio>` streaming backed by a real-time countdown engine that automatically transitions to the next track in the queue when a song finishes.
- **Interactive DJ Timeline Popups:** Displays timestamped `trivia`, `glossary` (e.g., Camelot harmonic mixing tips), and `sample_credit` notes synced to track playback.
- **⚡ Soundclash Live Battles:** 30-second real-time head-to-head track voting with live percentage bars, vote tallying, and automatic promotion of the winning track to the top of the queue.
- **Harmonic Metadata & Queue Management:** Tracks include acoustic metadata (`BPM`, `Camelot Key`, `Energy`, `Valence`) to support smooth transitions.
- **JWT Authentication & Protected Routes:** Full signup/login flow with persistent session handling and protected dashboard/lounge routes.

---

## 🛠️ Tech Stack

### Frontend (`/client`)
- **Framework:** React (Vite)
- **Routing:** React Router DOM
- **Styling:** Tailwind CSS
- **Real-Time & HTTP:** Socket.io Client, Axios

### Backend (`/server`)
- **Runtime & Framework:** Node.js, Express.js
- **Real-Time Engine:** Socket.io (room presence, `track.ended` auto-segues, `cast_vote` & `vote_updated` Soundclash events)
- **Database & ODM:** MongoDB, Mongoose
- **Authentication:** JSON Web Tokens (`JWT`), bcrypt

---

## 📁 Project Structure

```text
ai-dj-studio/
├── client/                     # React + Vite frontend
│   ├── src/
│   │   ├── api/                # Axios HTTP client configuration
│   │   ├── components/         # AuthForm, ProtectedRoute, TrackPlayerTimer, SoundclashCard, etc.
│   │   ├── hooks/              # Custom Socket.io hook (useSocket.js)
│   │   ├── pages/              # Lobby (/dashboard) & LoungeDashboard (/lounge/:id)
│   │   └── App.jsx             # Route definitions
│   └── package.json
│
├── server/                     # Express + Socket.io backend
│   ├── src/
│   │   ├── config/             # MongoDB connection setup
│   │   ├── controllers/        # Auth, Lounge, and AI route controllers
│   │   ├── models/             # Mongoose schemas (User, DJLounge, Track)
│   │   ├── routes/             # REST API endpoints (/api/v1/auth, /api/v1/lounges)
│   │   ├── sockets/            # Playback auto-segue & Soundclash socket handlers
│   │   ├── seedTracks.js       # Database seeder with cloud MP3 streams & cues
│   │   └── server.js           # Express & Socket.io entry point
│   └── package.json
│
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** (v18+ recommended)
- **MongoDB** (Local instance or MongoDB Atlas URI)

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/ai-dj-studio.git
cd ai-dj-studio
```

### 2. Backend Setup
```bash
cd server
npm install
```

Create a `.env` file inside `server/` with the following variables:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_super_secret_jwt_key
```

Seed the database with sample tracks, acoustic metadata, and cloud MP3 streams:
```bash
node src/seedTracks.js
```
*(Note: Run `node seedTracks.js` if `seedTracks.js` is in your `server/` root directory.)*

Start the backend server:
```bash
npm run dev
```

### 3. Frontend Setup
Open a new terminal window:
```bash
cd client
npm install
npm run dev
```

The app will be available at **`http://localhost:5173`**.

---

## 🔌 Core API & Socket Events

### REST Endpoints (`/api/v1`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/auth/signup` | Register a new user account |
| `POST` | `/auth/login` | Authenticate user and receive JWT + profile |
| `GET` | `/lounges` | Fetch available lounges |
| `POST` | `/lounges` | Create a new collaborative DJ lounge |
| `GET` | `/lounges/:id` | Get lounge state, populated current track, and queue |
| `GET` | `/health` | API health check |

### Socket.io Events
| Event | Direction | Purpose |
| :--- | :--- | :--- |
| `join_lounge` | Client → Server | Joins a user socket into a specific lounge room |
| `track.ended` | Client → Server | Signals current track completion to trigger auto-segue |
| `lounge.track.changed` | Server → Client | Broadcasts the next track to all connected listeners |
| `cast_vote` | Client → Server | Submits a user's Soundclash vote for a candidate track |
| `vote_updated` | Server → Client | Broadcasts updated live vote tallies to the room |

---

## 🔮 Future Enhancements

- **AI Setlist Generation:** Dynamic prompt-driven queue curation using BPM, energy curve, and Camelot harmonic compatibility.
- **Cloud Deployment:** Environment-based API/Socket URLs (`VITE_API_URL`) for one-click deployment on Render/Vercel.
- **Ephemeral Room Cleanup:** Automatic archival of inactive lounges with zero active participants.

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).
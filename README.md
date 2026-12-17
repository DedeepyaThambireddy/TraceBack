# TraceBack — Community Lost & Found Recovery Network

**TraceBack** is a full-stack **MERN (MongoDB, Express, React, Node.js)** lost-and-found platform built to help people recover lost belongings safely, verify ownership without mistakes, and coordinate secure public handoffs.

## Features and Functionality

### 1. Real User Accounts & Two-Role Access Control (`user` & `admin`)

* **Citizen Users (`user`)**: Register and sign in securely, report lost or found items with photo uploads, search and filter the **Recovery Feed**, bookmark potential matches, submit ownership claims, answer verification questions, and chat safely to coordinate pickups.

* **Administrator (`admin`)**: Access the **Administrator Command Center** to view platform recovery metrics (total reports, recovery rate, pending claims, flagged items), verify item custody, flag suspicious listings, mediate claims by asking verification questions, and suspend or reinstate abusive accounts. Roles are fixed and displayed cleanly as badges.

* **Permanent Default Admin**: Automatically initialized and synced on backend startup (`ensureDefaultAdmin.js`), ensuring admin access always works out of the box.

### 2. Multi-Question Ownership Verification (Mistake-Free Claims)

* Instead of relying on a single static question, once a claimant submits initial identifying details, the **Finder or Admin** can ask **multiple follow-up verification questions** directly inside the claim (using custom prompts or 1-click suggested questions).

* The claimant replies to each question individually, and the Finder or Admin marks each answer as **Matches** or **Mismatch** before approving—preventing accidental handoffs to the wrong person.

### 3. Clean Tabbed Claims & Safe Handoff Chat

* Compact 1-line status stepper (`Sent` › `Verified` › `Returned`).

* Organized into **3 clear tabs** per claim to avoid visual overload:

  1. **Verification Q&A**: Initial proof + multi-question verification workflow.

  2. **Handoff Chat**: Private bubble chat with 1-click quick-reply chips (*"Can we meet at the main security desk?"*, etc.).

  3. **Pickup & Contacts**: Pickup area, landmark, custody location, and privacy-first contact details (phone/email remain hidden until ownership is approved).

### 4. Live Smart Auto-Matching Engine

* Automatically scores opposite-type reports (`lost` ↔ `found`) by category, location overlap, brand, color, and title/description keywords.

* Powers both per-item match suggestions and the **Live Smart Match Preview** card on the Home page (`GET /api/items/live-match-preview`).

### 5. Real-Time Notifications & Community Helper Rankings

* **Instant Notifications**: Loaded immediately upon sign-in and refreshed automatically in the background (polling + tab focus) for new matches, incoming claims, verification questions, and chat messages.

* **Live User Rankings**: Confirming a return increments the helper's `itemsReturnedCount` in MongoDB and updates the **Community Helper Rankings** podium (Top 3 Gold/Silver/Bronze cards + ranked list).

### 6. Real-Life Utilities & Modern UI

* **Urgent Alerts**: Mark critical losses (pets, passports, wallets, medical items) as **Urgent** to pin them to the top of the Recovery Feed.

* **Saved Watchlist**: Bookmark items to track potential matches in **My Activity**.

* **1-Click Share Link**: Copy direct links to share reports in local or WhatsApp groups.

* **Light & Dark Theme Toggle**: Clean Ocean Blue & Neutral Slate palette, Light Theme by default with a persistent Light/Dark mode toggle.

## Technologies Used

### Frontend

* **React 18** & **Vite** — Fast component-based UI and dev server with API proxying.

* **Tailwind CSS** — Responsive styling and class-based Light/Dark theming.

* **Framer Motion** — Smooth page transitions, hover lifts, and modal animations.

* **React Router DOM v6** — Client-side routing and role-protected routes.

* **Axios** — HTTP client with automatic JWT bearer token injection.

* **Lucide React** — Consistent icon system.

### Backend

* **Node.js** & **Express.js** — RESTful API server.

* **MongoDB** & **Mongoose** — Document database, schemas, and text indexing.

* **JSON Web Tokens (`jsonwebtoken`)** & **`bcryptjs`** — Stateless authentication and password hashing.

* **Multer** — Local image upload handling for lost/found item photos.

* **CORS** & **`dotenv`** — Cross-origin support and environment configuration.

## Application Architecture

```
lost-and-found-mern/
├── backend/
│   ├── config/
│   │   └── db.js                   # MongoDB connection
│   ├── middleware/
│   │   └── authMiddleware.js       # JWT verification (protect) & role guard (authorizeRoles)
│   ├── models/
│   │   ├── User.js                 # Accounts, roles (user/admin), returned count, bookmarks
│   │   ├── Item.js                 # Lost/Found listings, urgency, custody, status
│   │   ├── Claim.js                # Claims, multi-question Q&A array, handoff chat messages
│   │   └── Notification.js         # Real-time user alerts
│   ├── routes/
│   │   ├── authRoutes.js           # Register, login, profile, leaderboard, bookmarks, notifications
│   │   ├── itemRoutes.js           # CRUD, image upload, moderation, live match preview
│   │   ├── claimRoutes.js          # Claims, follow-up Q&A, answer review, chat, return confirmation
│   │   └── adminRoutes.js          # Public stats, admin KPIs, member directory & suspension
│   ├── utils/
│   │   ├── ensureDefaultAdmin.js   # Auto-initializes permanent admin on startup
│   │   ├── matchEngine.js          # Smart Lost <-> Found scoring engine
│   │   └── rankingHelper.js        # Live community helper rankings
│   ├── server.js                   # Express app entry point
│   └── seed.js                     # Optional database reset utility
└── frontend/
    └── src/
        ├── api/axios.js            # Axios instance with JWT interceptor
        ├── context/
        │   ├── AuthContext.jsx     # Auth state, live notification polling, bookmarks
        │   └── ThemeContext.jsx    # Light/Dark theme state
        ├── components/             # Navbar, ItemCard, ClaimModal
        └── pages/                  # AboutHome, RecoveryFeed, ReportItem, ItemDetail,
                                    # MyActivity, AdminPanel, Login, Register
```

## Setup and Installation Instructions

### Prerequisites

* **Node.js** (v18+ recommended)

* **MongoDB** running locally (`mongodb://127.0.0.1:27017`) or a MongoDB Atlas connection string.

### 1. Backend Installation

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend/` folder:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/traceback_lost_found
JWT_SECRET=super_secret_traceback_jwt_key_change_in_prod
CLIENT_URL=http://localhost:5173
DEFAULT_ADMIN_NAME=TraceBack Admin
DEFAULT_ADMIN_EMAIL=admin@traceback.org
DEFAULT_ADMIN_PASSWORD=Admin@1234
```

### 2. Frontend Installation

```bash
cd frontend
npm install
```

## Instructions to Run the Application

1. **Start the Backend Server** (from `backend/`):

   ```bash
   npm run dev
   ```

   * Runs on `http://localhost:5000`.

   * Automatically connects to MongoDB and initializes the permanent **Default Admin** account.

2. **Start the Frontend App** (from `frontend/`):

   ```bash
   npm run dev
   ```

   * Runs on `http://localhost:5173`.

3. **Login Credentials**:

   * **Default Admin**: `admin@traceback.org` / `Admin@1234`

   * **Regular Users**: Click **Get Started** → **Create an account** to register a real user account.

## Screenshots / Demonstration

| View | Preview |
| ----- | ----- |
| **Home / About Page & Live Smart Match Preview** | `![Home Page](./screenshots/Homepage.png)` |
| **Recovery Feed (Search, Filters & Urgent Items)** | `![Recovery Feed](./screenshots/Recoveryfeed.png)` |
| **My Activity — Tabbed Claims & Verification Q&A** | `![My Activity & Claims](./screenshots/Myactivity.png)` |
| **Community Helper Rankings** | `![Community Helper Rankings](./screenshots/Rankings.png)` |
| **Admin Command Center** | `![Admin Command Center](./screenshots/AdminCommandCenter.png)` |

## AI Development Experience (Note on Code0)

During this project, **I did not use Code0** because my laptop froze and became unresponsive whenever I attempted to install it. To stay productive without risking system crashes, I relied on **AI-assisted development via Gemini** in the browser instead of a local Code0 installation.

### Specific Tasks Where AI Assisted Development

1. **Full-Stack MERN Scaffolding & Role-Based Auth**: Designed the MongoDB schemas (`User`, `Item`, `Claim`, `Notification`), Express REST routes, JWT authentication middleware, and the two-role (`user` and `admin`) permission model, including automatic default admin initialization on server startup.

2. **Smart Auto-Matching Engine (`matchEngine.js`)**: Implemented the scoring algorithm that compares `lost` and `found` reports across category, location words, brand, color, and description keywords to power both item-level match suggestions and the Home page Live Smart Match Preview.

3. **Multi-Question Claim Verification & Tabbed Handoff UI**: Refactored the claim workflow so finders and admins can ask multiple follow-up verification questions, mark answers as matching/mismatching, and coordinate pickups inside a clean 3-tab interface (**Verification Q&A**, **Handoff Chat**, **Pickup & Contacts**).
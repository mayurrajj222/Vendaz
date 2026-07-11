# Real-Time Team Chat Application

A high-fidelity, real-time chat application featuring a **React Native** frontend and a **Node.js + Express + Socket.io** backend. Designed to look handcrafted, professional, and visually premium with attention to small UX details (consecutive bubble grouping, dynamic date separators, presence tracking, typing wave indicators, local state storage persistence, and dynamic network failovers).

---

## 🛠️ Project Architecture

```
Vendaz/
├── server/                     # Backend Node.js Environment
│   ├── data/                   # JSON Persistent Database (auto-generated)
│   ├── db.js                   # Lightweight Async Database Service & Presence Tracker
│   ├── routes.js               # REST APIs (History & API fallback messaging)
│   ├── socket.js               # Socket.io connection coordinator & event bindings
│   ├── package.json            # Server package configurations
│   └── index.js                # Server entry point script
├── src/                        # React Native Frontend Source
│   ├── components/             # Reusable UI Elements (AvatarPicker, Bubble, Wave, presence)
│   ├── screens/                # UI screens (LoginOnboarding, ChatRoom)
│   ├── services/               # Communications (REST Client, Socket client configuration)
│   ├── hooks/                  # Orchestrators (useChat custom logic hook)
│   ├── types/                  # TypeScript interfaces (Unified interfaces)
│   └── utils/                  # Utilities (AsyncStorage driver with memory failover)
├── App.tsx                     # Frontend entry router
└── package.json                # Root package configurations
```

---

## 🚀 Getting Started

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) (v22.11.0 or higher recommended) and the [React Native Environment Setup](https://reactnative.dev/docs/set-up-your-environment) completed.

---

### Step 1: Run the Backend Server

1. Navigate to the `server/` directory:
   ```bash
   cd server
   ```
2. Install backend dependencies:
   ```bash
   npm install
   ```
3. Boot the server in development mode:
   ```bash
   npm run dev
   ```
   The backend runs on **port 3001** (`http://localhost:3001`). 
   On startup, it automatically spins up a file-backed JSON database in `server/data/messages.json` pre-seeded with sample message threads to make testing look immediate and organic.

---

### Step 2: Run the React Native Frontend

1. Ensure you are in the workspace root directory.
2. Install the frontend dependencies:
   ```bash
   npm install
   ```
3. Start the Metro bundler:
   ```bash
   npm start
   ```
4. Build and boot the application in a simulator or physical device:
   * **Android Emulator**:
     ```bash
     npm run android
     ```
   * **iOS Simulator**:
     ```bash
     npm run ios
     ```

---

## 📝 Environment Variables

Both the backend and frontend are pre-configured to run with stable defaults out of the box. You can customize them using `.env` files if required:

### Backend Configuration (`server/.env`)
* `PORT`: Port the Express server binds to (default: `3001`).

### Frontend Host Selection
To make mobile testing on different simulators/devices seamless, the **Login Screen contains an Advanced Connection Settings dropdown**. You can input the host address dynamically:
* **Android Emulator**: Set host to `10.0.2.2:3001` (default). This matches the loopback address of your host machine.
* **iOS Simulator**: Set host to `localhost:3001`.
* **Physical Device**: Set host to your computer's local IP address (e.g. `192.168.1.15:3001`) and ensure both your computer and the phone are on the same Wi-Fi network.

---

## 🎨 Design Decisions

To achieve the requested **"not look like AI made"** visual grade, the application includes several deliberate UX and design choices:

1. **Slate & Indigo Palette**: Instead of default plain colors, the UI implements a curated theme using deep slate (`#0F172A`), active card slates (`#1E293B`), and vibrant indigo (`#6366F1`) as the primary brand accent.
2. **Consecutive Date Headers**: Message timelines contain clean, uppercase date group indicators (e.g. `TODAY`, `YESTERDAY`, `SUNDAY, JULY 12`).
3. **Presence & Avatars**: Users can select from 8 distinct emojis and matching gradient circles during login onboarding. The room displays a live indicator icon (e.g. `👥 3`) showing the exact count of active socket sessions. Clicking this displays a presence card showing other users.
4. **Staggered Typing Wave Animation**: When someone is typing, we render a triple staggered dot bounce wave built on standard Native animation drivers for a premium feel.
5. **Fail-Safe REST Fallback**: If the Socket connection undergoes a temporary network drop, sending a message fails over to the HTTP REST endpoint (`POST /api/messages`), which saves the message and triggers backend broadcasts.
6. **Smart Storage Wrapper**: AsyncStorage values are safely loaded on boot to skip onboarding logins. In the event of a native module loading failure, the helper automatically rolls over to memory caching to prevent runtime crashes.
7. **Clean TS Declarations**: Every state, callback, and network model is strictly typed without the generic `any` escape-hatch.

---

## 🧠 Assumptions Made

1. **Local persistence**: A local file system backend database (`messages.json`) is preferred for local testability instead of requiring external MongoDB Atlas links.
2. **Session Identification**: A user is uniquely identified by their chosen username. If a new socket logs in with an existing username, they are mapped to the same active session (supporting cross-device testing).
3. **Default Emulator Porting**: Android Emulator loopback `10.0.2.2` is configured as the default host in the codebase.

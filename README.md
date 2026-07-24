# 🌌 Cave Chate — Premium Glassmorphic Chat App

Cave Chate is a premium, high-fidelity real-time chatting and video-calling application built with React Native (Expo Router) for Web, Android, iOS, and Desktop (Electron). It features a modern translucent glassmorphism design language with dynamic dual-theme support (Dark Mode and Aqua Light Mode).

---

## 🚀 Live Access & Deployment Links
- **Live Production Web App:** [https://dist-lemon-nine-39.vercel.app](https://dist-lemon-nine-39.vercel.app/login)
- **Production static build folder:** `/dist` (Ready for deployment on Vercel, Netlify, or Firebase Hosting)

---

## ✨ Features

### 1. Real-time Chatting & File Sharing
- **Real-time Messaging:** Powered by Firestore real-time snapshots.
- **Media transfers:** Send images, videos, audio clips, and documents (PDF, Doc, Excel, PPT).
- **In-App Players (Web):** Play videos and audio clips directly inside chat bubbles on Web.
- **High-Compatibility Downloads:** Safe Base64-to-Blob conversion for downloads on mobile web.

### 2. Live Seen/Read Receipts
- **Status Indicators:**
  - `Sent`: Single grey tick (✔️) when the message reaches Firestore.
  - `Read / Seen`: Double blue ticks (✔️✔️) instantly when the recipient opens the chat.

### 3. Voice & Video Calling
- **Web Camera access:** Uses browser `getUserMedia` to capture real-time camera streams on Web.
- **PIP overlay grid:** Translucent rounded PIP display showing local stream alongside remote participant profiles.
- **Call logs sync:** Synced calls database logging outgoing, incoming, and missed records on both devices.

### 4. Interactive Profile & Aqua Theme
- **Aqua Light Mode:** Premium soft-cyan theme designed with readable accents and clear backgrounds.
- **Profile Customization:** Edit name updates saved in Firestore instantly.
- **Unique User Codes:** 10-digit formatted code (`XXXX-XXX-XXX`) for adding new connections.

---

## 🛠️ Tech Stack & Structure
- **Frontend:** React Native (Web / Expo SDK 57)
- **Navigation:** Expo Router (File-based routing)
- **State Management:** Zustand (Stores for Auth, Chats, Calls, and Themes)
- **Database:** Firebase Firestore (Real-time updates)
- **Desktop Container:** Electron framework

---

## 💻 Running the Project Locally

### Prerequisites
Make sure you have Node.js installed.

### 1. Run the Web/Mobile Server
```bash
npm run start
# or start directly with LAN IP sharing enabled:
npx expo start --lan
```
*Open [https://dist-lemon-nine-39.vercel.app](https://dist-lemon-nine-39.vercel.app) to access the live web application.*

### 2. Run the Electron Desktop App
```bash
npm run electron
```

### 3. Build for Production Web
```bash
npm run build:web
```
*Build output will be generated inside the `/dist` directory.*

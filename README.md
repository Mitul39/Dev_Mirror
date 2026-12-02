# DevMirror

A full-stack, offline-resilient **Cloud IDE & Collaborative Web Development Platform** built with **Next.js 15**, **React 19**, **TypeScript**, **Monaco Editor**, **Yjs**, and **NextAuth.js**.

DevMirror lets developers, students, and teams write HTML, CSS, and JavaScript in the browser with instant live preview, real-time multi-user collaboration, local AI assistance via Ollama, and one-click ZIP project export—without requiring local IDE setup or constant database connectivity.

---

## ✨ Key Features

- **VS Code-Powered Editor ([`components/code-editor.tsx`](components/code-editor.tsx))**: Built on **Monaco Editor** (`@monaco-editor/react`) with multi-file tabs, syntax highlighting, and dark/light theming.
- **Real-Time Collaboration ([`components/collaboration-system.tsx`](components/collaboration-system.tsx))**: Powered by **Yjs** (`yjs`, `y-monaco`, `y-websocket`) CRDT synchronization for conflict-free multi-user editing, live presence/awareness, and role-based access (`owner`, `editor`, `viewer`).
- **Sandboxed Live Preview ([`components/live-preview.tsx`](components/live-preview.tsx))**: Renders HTML, CSS, and JS in an isolated `<iframe>` and intercepts `console.log`, `console.warn`, `console.error`, and runtime errors back into an in-editor console via `postMessage`.
- **Offline-First & Resilient Persistence ([`hooks/use-autosave.ts`](hooks/use-autosave.ts), [`lib/localStore.ts`](lib/localStore.ts))**:
  - Instant `localStorage` caching + debounced server autosave.
  - Circuit-breaker database health tracking ([`lib/dbHealth.ts`](lib/dbHealth.ts)) with automatic local JSON fallback (`.devmirror-data.json`) when MongoDB Atlas is unavailable.
- **Authentication ([`lib/auth.ts`](lib/auth.ts))**: NextAuth.js v4 supporting **GitHub OAuth** and **Email/Password Credentials** (`bcryptjs` + JWT).
- **Local AI Coding Assistant ([`components/ai-assistant.tsx`](components/ai-assistant.tsx), [`app/api/ollama/route.ts`](app/api/ollama/route.ts))**: Integrates with a local **Ollama** instance (`http://localhost:11434/api/generate`) plus built-in smart code snippets—no external AI API keys required.
- **Starter Templates ([`lib/templates.ts`](lib/templates.ts), [`app/templates/page.tsx`](app/templates/page.tsx))**: Ready-to-use templates including Portfolio, Cyber Portfolio, SaaS Landing, Neon Landing, Admin Dashboard, Blog, E-commerce Store, and Mobile App Landing.
- **Project Export ([`app/api/files/download/route.ts`](app/api/files/download/route.ts))**: Server-side `.zip` bundling via `archiver` for instant project downloads.

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Framework** | Next.js 15 (App Router), React 19, TypeScript 5 |
| **Styling & UI** | Tailwind CSS v3, Radix UI primitives, Lucide React, Sonner |
| **Editor & Sync** | Monaco Editor (`@monaco-editor/react`), Yjs (`yjs`, `y-monaco`, `y-websocket`) |
| **Auth & Security** | NextAuth.js v4, `bcryptjs`, `jsonwebtoken` |
| **Database** | MongoDB (Mongoose) with local JSON fallback; Prisma schema (`postgresql`) |
| **AI & Utilities** | Ollama (`llama2`), `archiver`, `nodemailer`, `zod`, `react-hook-form` |

---

## 🚀 Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/Mitul39/Dev_Mirror.git
cd Dev_Mirror
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables
Create a `.env.local` file in the root directory (see [`.env.example`](.env.example) and [`MONGODB_SETUP.md`](MONGODB_SETUP.md)):

```env
# MongoDB (optional — app falls back to localStore if unavailable)
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/devmirror?retryWrites=true&w=majority
MONGODB_DB_NAME=devmirror

# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXT_PUBLIC_URL=http://localhost:3000
NEXTAUTH_SECRET=your-random-secret

# GitHub OAuth (optional)
GITHUB_CLIENT_ID=your-github-client-id
GITHUB_CLIENT_SECRET=your-github-client-secret

# Development
SKIP_EMAIL_VERIFICATION=true
```

### 4. Run the development server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📁 Project Structure

```text
├── app/
│   ├── api/            # Next.js API routes (auth, signup, projects, autosave, files, ollama)
│   ├── auth/           # Sign In / Sign Up & email verification pages
│   ├── dashboard/      # Project dashboard (search, star, duplicate, delete)
│   ├── editor/         # Main IDE workspace (Monaco, live preview, AI, collaboration)
│   └── templates/      # Template gallery
├── components/         # Core IDE components & Radix/Shadcn UI primitives
├── hooks/              # Custom hooks (use-autosave, use-toast, etc.)
├── lib/                # Auth config, MongoDB connection, dbHealth, localStore, templates
├── models/             # Mongoose schemas (User, Project, File)
└── prisma/             # Prisma schema
```

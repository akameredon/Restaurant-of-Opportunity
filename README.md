# Restaurant of Opportunity

A self-contained, voice-first web app that learns what someone needs and serves them a short, curated "menu" of real, local opportunities. Designed to support both the formal and informal economy by removing friction—no search bars, no dense listings, and no typing required.

## 🌟 Overview

Restaurant of Opportunity flips the traditional job board model. Instead of forcing users to navigate complex search filters and read through endless listings, it uses a conversational "menu" model:
1. Greet the user and ask what they're looking for or good at.
2. The user replies via a simple voice note.
3. The app extracts 2–4 relevant skill/interest tags.
4. The user receives 3–5 hyper-relevant, local opportunities.

It's a standalone web app with no app-store install required, built with low app-literacy in mind, and doesn't rely on third-party messaging platforms.

## 🏗️ Architecture

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS
- **Backend:** Node.js, Express, TypeScript
- **Database:** Supabase (PostgreSQL) for storing users, opportunities, interactions, and categories
- **AI Layer:** Gemini API (multimodal) for transcribing voice notes and extracting tags
- **Notifications:** Web Push (VAPID) for weekly proactive check-ins

## 🚀 Features

- **Voice-First Onboarding:** Users record a short voice note describing their skills or needs.
- **Smart Tagging:** Gemini AI accurately transcribes the audio and maps it to a controlled vocabulary of opportunity categories.
- **Curated Menu:** Returns a short list of current matches, each with a clear, one-line description and a next step (e.g., "Call to Apply").
- **Admin Dashboard:** A built-in, secure interface for managing and curating the local opportunity database.
- **Privacy-Resistant:** No passive background tracking or device monitoring.

## 🛠️ Setup & Local Development

### Prerequisites
- Node.js (v18+)
- A Supabase project
- A Gemini API Key
- VAPID keys for Web Push

### Environment Variables
Copy `.env.example` to `.env` and fill in the values:

```env
GEMINI_API_KEY="your_gemini_api_key"
SUPABASE_URL="your_supabase_url"
SUPABASE_SERVICE_ROLE_KEY="your_supabase_service_role_key"
VAPID_PUBLIC_KEY="your_vapid_public_key"
VAPID_PRIVATE_KEY="your_vapid_private_key"
ADMIN_PASSWORD_HASH="your_bcrypt_admin_password_hash"
SESSION_SECRET="your_jwt_session_secret"
```

### Installation

```bash
# Install dependencies
npm install

# Start the development server
npm run dev
```

### Building for Production

```bash
# Build the frontend and compile the backend
npm run build

# Start the production server
npm run start
```

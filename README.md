# EngageFlow Sync 🚀

![EngageFlow Sync](https://img.shields.io/badge/Status-Active-success)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=flat&logo=react&logoColor=61DAFB)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=flat&logo=supabase&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=flat&logo=tailwind-css&logoColor=white)

**EngageFlow Sync** is a modern, AI-powered Customer Relationship Management (CRM) platform designed to streamline sales workflows. It acts as your fully automated sales assistant—handling everything from parsing data and scoring leads, to booking Google Meets and sending automated email follow-ups.

This project was built from the ground up to demonstrate a robust architecture involving LLM integration, Third-Party OAuth, Serverless Edge Functions, and Row Level Security.

---

## 🌟 How the Features Work Under the Hood

### 1. Einstein AI Chat Assistant & Lead Scoring
Our AI Chatbot goes far beyond simple text generation; it has full operational context of your CRM.

* **How it works:** When you chat with the AI (e.g. typing `"AI_LEAD_SCORING"` or pressing the Quick Action button), the React frontend calls a **Supabase Edge Function** (`/v1/batch-lead-score`).
* **The Magic:** The Deno-based Edge Function securely fetches your leads directly from the PostgreSQL database using your authenticated Session ID. It then streams this data to a Large Language Model API (like Groq/OpenAI), instructing it to analyze contact titles, deal values, and notes to assign an intelligent `1-100` score and categorize them explicitly as `Hot`, `Warm`, or `Cold`.
* **Streaming Responses:** Normal conversational queries hit the `/v1/ai-chat` Edge Function, which uses Server-Sent Events (SSE) to stream the text back character-by-character into the UI for a snappy, ChatGPT-like feeling.

### 2. Smart Scheduling & Google Meet Integration
Automating the meeting booking process while avoiding calendar conflicts.

* **How it works:** When the AI determines a hot lead needs a meeting, it triggers the `/v1/schedule-call` Edge function.
* **Algorithm:** It looks at your upcoming `calendar_events` and automatically calculates optimal 30-minute to 1-hour time slots during standard business hours (skipping weekends).
* **Google Integration:** When you click "Create Google Meet", the frontend uses the **Google Identity Services API**. You authorize your Google Account with specific calendar scopes. Your browser directly contacts the Google Calendar API to silently create a new event containing a dynamically generated Google Meet link.

### 3. Automated Email Drafting & Sending
A CRM isn't complete without the ability to reach out explicitly.

* **How it works:** Once a Google Meet is generated, the React application automatically triggers the `/v1/send-meeting-email` Edge Function.
* **The Flow:** The frontend passes the newly minted Google Meet URL, the Meeting Time, and the target Contact's Email.
* **Delivery:** The Edge Function securely communicates with an Email Delivery Provider (like Resend or SendGrid) to dispatch a beautifully formatted HTML email directly to the prospect’s inbox, containing the calendar block and the Meet link.

---

## 🛠️ Technology Stack Breakdown

**Frontend Application:**
- **React (v18)** + **Vite:** High performance UI framework and bundler.
- **TypeScript:** Ensuring strict data types across API boundaries.
- **TailwindCSS & shadcn/ui:** Utility-first CSS and pre-built accessible Radix components.

**Backend & Infrastructure:**
- **Supabase PostgreSQL:** Fully relational, open-source database.
- **Supabase Edge Functions (Deno):** Serverless architecture for handling third-party integrations securely without exposing API keys to the browser.
- **Supabase Auth & RLS:** Row Level Security ensuring every user can only ever access their own isolated tenant CRM data.
- **Google Cloud APIs:** OAuth 2.0 integration for Google Meet and Google Calendar integrations.

---

## 🚀 Getting Started Locally

Follow these instructions to run the application on your local machine for development.

### Prerequisites
* Node.js v18+
* A Supabase Project Account
* A Google Cloud Project (for Calendar API tests)

### Local Setup

1. **Clone & Install**
   ```bash
   git clone https://github.com/muhammad-noman732/AI-automated-crm.git
   cd AI-automated-crm
   npm install
   ```

2. **Environment Variables**
   Create a `.env.local` file in the root directory:
   ```env
   VITE_SUPABASE_URL="https://your-project-id.supabase.co"
   VITE_SUPABASE_ANON_KEY="your-anon-api-key"
   ```

3. **Initialize the Database Schema**
   Download and link the Supabase CLI, log in, and push the relational architecture:
   ```bash
   npx supabase login
   npx supabase link --project-ref your-project-id
   npx supabase db push
   ```

4. **Seed Database with Demo Data**
   Copy the contents of `supabase/seed.sql` and run it in your Supabase SQL Editor to populate the CRM with demo contacts and deals.

5. **Start Development Server**
   ```bash
   npm run dev
   ```

---

## 🤝 Contributing
Contributions, issues, and feature requests are always welcome!
Feel free to check out the issues page if you want to contribute.

## 📄 License
This project is open-source and available under the MIT License.

# mindbridge-companion

## Purpose

CSE 400 thesis prototype for an HCI study on AI chatbot dependency among Bangladeshi undergraduate students.

It is a **design demonstration** of a proactive, rule-based nudge companion. It uses fictional personas only. It is **not** a clinical tool and does not diagnose anyone.

## Stack

- Next.js (App Router, JavaScript) + Tailwind CSS
- Node API routes (`app/api/*`)
- MongoDB Atlas (anonymous nudge events only)
- Gemini free API (rewords approved fallback text only)

## How to run

1. Install dependencies: `npm install`
2. Copy `.env.local.example` to `.env.local` and fill in `MONGODB_URI` and `GEMINI_API_KEY`. Never commit `.env.local`.
3. Start the dev server: `npm run dev`
4. Open http://localhost:3000

Other commands: `npm run lint`, `npm run build`, `npm start`.

## Phases

1. Setup
2. Chat + Rules + Fallback
3. Gemini route
4. MongoDB + Insights
5. Demo mode + Support + Privacy
6. Slides + Recording

See `CLAUDE.md` for the project rules.

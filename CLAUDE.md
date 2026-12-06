@AGENTS.md

# mindbridge-companion: project rules

## Purpose
- Design demonstration of a proactive, rule-based nudge companion (CSE 400 thesis, HCI study on AI chatbot dependency among Bangladeshi undergraduate students).
- Not clinical. Not a diagnosis tool.

## Stack
- Next.js (JavaScript, App Router) + Tailwind CSS.
- Node API routes.
- MongoDB Atlas.
- Gemini free API.

## Architecture
- Rules run in the browser and decide which nudge appears. Gemini never decides this.
- The nudge card is rendered by our app as a separate component below the bot reply. It is never part of Gemini's answer text.
- Session time and local hour come from the browser timer and clock. Gemini does not know them.
- In Phase 3 Gemini will answer study questions. It receives only the last 8-10 sanitized messages, never the full history. Messages with serious phrases are never sent to Gemini.
- Chat history is in localStorage only.
- All nudge texts live only in `data/nudgeTexts.js`. All trigger logic lives only in `lib/triggers.js`.
- How to add a trigger: see `docs/ADDING_A_TRIGGER.md`.

## Nudge logic
- Rules in `lib/rules.js` decide which nudge appears.
- Gemini only rewords an approved fallback text (`lib/fallbacks.js`).
- Always keep a fallback sentence if Gemini fails.

## Content limits
- Never diagnose, label, or score a person.
- No advice.
- Never suggest medicine or treatment.
- No causal claims (for example "AI use causes low mood").

## Nudge card
- Every nudge card has three buttons: thanks / not now / why did I see this.

## Privacy and data
- Never store chat text, names, or identifiers on the server or in the database.
- Store only anonymous `nudge_events`: anonymous session id, trigger, shown, choice, time.
- Chat history lives in browser localStorage only.
- Send Gemini only the trigger type plus at most the last 1-2 sanitized messages.
- Sanitize names, phone numbers, and addresses first (`lib/sanitizer.js`).

## Secrets
- `GEMINI_API_KEY` stays on the server only.
- Never use `NEXT_PUBLIC_` for secrets.
- Do not enable billing.
- Never create `.env.local` with real values. Use `.env.local.example` as the template.

## Demo data
- Demo and Insights use fictional personas and demo data only (`data/personas.js`).
- No real student text goes to Gemini.

## Support page
- Only helplines the project owner has verified.
- The UAP DSW number, hours, and room stay EMPTY until the project owner provides them.
- Never invent a phone number.

## UI
- UI language: Bangla and English.

## Workflow
- Work phase by phase. Do not start the next phase unless the project owner says so.
- Phases: 1 Setup, 2 Chat + Rules + Fallback, 3 Gemini route, 4 MongoDB + Insights, 5 Demo mode + Support + Privacy, 6 Slides + Recording.
- Do not run `git commit`. The project owner commits.

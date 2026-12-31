# LUNARA AI

Independent AI workspace with user-selectable Gemini and OpenAI providers. This project is separate from HerStudio.

## Run locally
- Node.js 20.9+
- Copy `.env.example` to `.env.local` and add provider keys.
- Run `npm install`, then `npm run dev`.

## Security
Provider API keys are read only by the server route and are never sent to browser code. Never commit real API keys.

## Current phase
The initial assistant UI and server-side provider routing are implemented. Sign-in, database-backed chat history, admin workspace, file uploads, web research, voice and subscription billing are not implemented yet.

## Cost note
Gemini API usage depends on current free-tier eligibility and quotas. OpenAI API usage is billed separately and is not included in a ChatGPT subscription.

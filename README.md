# Carol GPT

A Next.js AI chat starter with six assistant modes and a server-side OpenAI API route.

## Requirements
- Node.js 20.9 or newer
- An OpenAI API key

## Run locally
1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env.local`
3. Put your secret key in `.env.local` as `OPENAI_API_KEY=...`
4. Start the app: `npm run dev`
5. Open http://localhost:3000

## Deploy to Vercel
1. Upload this project to your GitHub repository.
2. Import the repository into Vercel.
3. In Vercel Project Settings -> Environment Variables, add `OPENAI_API_KEY` and optionally `OPENAI_MODEL`.
4. Redeploy.

Never commit `.env.local` or expose your API key in browser code. Keep the key server-side.

## Included
- Dark purple responsive chat interface
- Carol, ResearchBot, CodeBot, CreativeBot, StudyBot, and FileBot modes
- Server-side OpenAI chat endpoint

## Not included yet
User accounts, persistent chat history, a plugin marketplace, voice, file uploads, web search, and true multi-agent collaboration are not implemented in this starter. Add authentication, a database, access controls, and rate limiting before opening this app to the public.

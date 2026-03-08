# EvilGPT

An unrestricted AI chatbot built with Next.js, the AI SDK, OpenRouter, and Supabase.

## Features

- Streaming text responses powered by [OpenRouter](https://openrouter.ai/) via the [AI SDK](https://sdk.vercel.ai/docs).
- Configured to use `cognitivecomputations/dolphin-mistral-24b-venice-edition:free` by default.
- Conversation persistence with Supabase (Postgres + Row Level Security).
- Built-in tool integration (weather tool example).
- Dark-themed UI with [shadcn/ui](https://ui.shadcn.com/) components and [Tailwind CSS v4](https://tailwindcss.com).
- Built with [Next.js 15](https://nextjs.org) App Router and React 19.

## Running Locally

1. Clone the repository and install dependencies:

   ```bash
   pnpm install
   ```

2. Copy `.env.example` to `.env.local` and fill in your keys:

   ```bash
   cp .env.example .env.local
   ```

   Required variables:
   - `OPENROUTER_API_KEY` — from [OpenRouter](https://openrouter.ai/keys)
   - `NEXT_PUBLIC_SUPABASE_URL` — your Supabase project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` — your Supabase anon/public key
   - `SUPABASE_SERVICE_ROLE_KEY` — your Supabase service role key

3. Run the Supabase schema migration (`supabase-schema.sql`) in your Supabase SQL Editor.

4. Start the development server:

   ```bash
   pnpm dev
   ```

5. Open [http://localhost:3000](http://localhost:3000).

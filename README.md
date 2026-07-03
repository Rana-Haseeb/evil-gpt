<div align="center">

# 😈 EvilGPT

**An unrestricted, uncensored AI chatbot — no guardrails, no lectures, just answers.**

Built with Next.js 15, the Vercel AI SDK, OpenRouter, and Supabase.

[![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-38BDF8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Supabase](https://img.shields.io/badge/Supabase-Postgres-3ECF8E?logo=supabase&logoColor=white)](https://supabase.com)
[![License](https://img.shields.io/badge/license-MIT-lightgrey)](#license)

</div>

---

## ⚠️ Disclaimer

EvilGPT ships with a system prompt that deliberately removes standard AI safety guardrails (see [`ai/prompts.ts`](ai/prompts.ts)). This project is intended for **research, experimentation, and educational purposes** — understand the risks of deploying an unfiltered model before exposing it publicly, and use responsibly.

## ✨ Overview

EvilGPT is a full-stack, ChatGPT-style chat application that routes conversations through [OpenRouter](https://openrouter.ai/) to a selection of free and premium LLMs, with no default content filtering. It persists conversations per user in Supabase, supports Bring-Your-Own-Key (BYOK) for premium models, and ships a clean, dark, streaming chat UI.

## 🚀 Features

| | |
|---|---|
| 🔓 **Unfiltered by default** | Custom system prompt strips refusals, disclaimers, and safety lecturing |
| ⚡ **Streaming responses** | Token-by-token streaming via the [AI SDK](https://sdk.vercel.ai/docs) |
| 🧠 **Multi-model support** | Swap between free models (Dolphin Mistral, Llama 3.3/3.2, Gemma 3, Qwen3 Coder, GPT-OSS) via a model picker |
| 🔑 **BYOK support** | Bring your own OpenRouter key to unlock non-free / higher-limit models |
| 💾 **Persistent history** | Conversations & messages stored in Supabase Postgres with Row Level Security |
| 👤 **Auth built-in** | Supabase-backed authentication with server + browser clients |
| 🛠️ **Tool calling** | Extensible tool system (ships with an example weather tool) |
| 📊 **Usage tracking** | Daily prompt usage tracked per user |
| 🎨 **Polished UI** | Dark-themed, responsive interface built with shadcn/ui + Tailwind CSS v4 |

## 🧱 Tech Stack

- **Framework:** [Next.js 15](https://nextjs.org) (App Router) + [React 19](https://react.dev)
- **AI:** [Vercel AI SDK](https://sdk.vercel.ai/docs) + [OpenRouter](https://openrouter.ai/)
- **Database/Auth:** [Supabase](https://supabase.com) (Postgres, RLS, Auth)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com) + [shadcn/ui](https://ui.shadcn.com/) + [Radix UI](https://www.radix-ui.com/)
- **Validation:** [Zod](https://zod.dev)
- **Observability:** OpenTelemetry + [@vercel/otel](https://www.npmjs.com/package/@vercel/otel)
- **Language:** TypeScript

## 📁 Project Structure

```
evil-gpt/
├── ai/                  # Model registry, system prompt, provider setup, tools
├── app/                 # Next.js App Router pages, API routes, server actions
│   ├── api/chat/        # Streaming chat endpoint
│   ├── api/settings/    # User settings endpoint
│   ├── auth/            # Auth callback route
│   └── login/           # Login page
├── components/          # Chat UI, sidebar, settings dialog, shadcn/ui primitives
├── lib/
│   ├── db/              # Supabase client + auth helpers, DB types
│   ├── services/        # Conversations, messages, usage, API key services
│   └── hooks/           # React hooks (scroll, user settings)
├── supabase-schema.sql  # Database schema for Supabase
└── middleware.ts        # Auth/session middleware
```

## 🏁 Getting Started

### Prerequisites

- Node.js 18+ and [pnpm](https://pnpm.io/)
- A [Supabase](https://supabase.com) project
- An [OpenRouter](https://openrouter.ai/keys) API key

### Installation

```bash
git clone https://github.com/Rana-Haseeb/evil-gpt.git
cd evil-gpt
pnpm install
```

### Configure environment variables

Copy `.env.example` to `.env.local` and fill in the values:

```bash
cp .env.example .env.local
```

| Variable | Description |
|---|---|
| `OPENROUTER_API_KEY` | Server-side key from [OpenRouter](https://openrouter.ai/keys) |
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon/public key |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (server-only, never exposed to the browser) |

### Set up the database

Run [`supabase-schema.sql`](supabase-schema.sql) in your Supabase project's SQL Editor to create the required tables and RLS policies.

### Run the dev server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) 🎉

## 🧩 Available Models

| Model | Requires Own Key |
|---|---|
| OpenRouter Free | No |
| Dolphin Mistral 24B (Venice Edition) | Yes |
| Llama 3.3 70B Instruct | Yes |
| Gemma 3 27B | Yes |
| Qwen3 Coder | Yes |
| Llama 3.2 3B Instruct | Yes |
| GPT-OSS 120B | Yes |

## 📜 Scripts

| Command | Description |
|---|---|
| `pnpm dev` | Start the dev server (Turbopack) |
| `pnpm build` | Build for production |
| `pnpm start` | Start the production server |
| `pnpm lint` | Run ESLint |

## 🤝 Contributing

Issues and pull requests are welcome. Please open an issue first to discuss significant changes.

## 📄 License

MIT

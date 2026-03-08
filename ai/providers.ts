import "server-only";

import { createOpenAI } from "@ai-sdk/openai";
import { customProvider } from "ai";

import { MODELS } from "@/ai/models";
import { getServerEnv } from "@/lib/env";

const openrouter = createOpenAI({
  name: "openrouter",
  apiKey: getServerEnv().openrouterApiKey,
  baseURL: "https://openrouter.ai/api/v1",
});

// Register every model from the registry using .chat() so requests
// hit /chat/completions (OpenRouter doesn't support the Responses API).
const languageModels = Object.fromEntries(
  MODELS.map((id) => [id, openrouter.chat(id)]),
);

export const model = customProvider({ languageModels });

/**
 * Create a provider instance using a user-supplied OpenRouter API key.
 * Used for BYOK (Bring Your Own Key) — non-free models.
 */
export function createUserProvider(userApiKey: string) {
  const userOpenRouter = createOpenAI({
    name: "openrouter-user",
    apiKey: userApiKey,
    baseURL: "https://openrouter.ai/api/v1",
  });

  const userLanguageModels = Object.fromEntries(
    MODELS.map((id) => [id, userOpenRouter.chat(id)]),
  );

  return customProvider({ languageModels: userLanguageModels });
}

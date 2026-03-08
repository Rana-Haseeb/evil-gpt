import {
  defaultModel,
  FREE_MODEL,
  MODELS,
  requiresOwnKey,
  supportsTools,
  type ModelID,
} from "@/ai/models";
import { SYSTEM_PROMPT } from "@/ai/prompts";
import { createUserProvider, model } from "@/ai/providers";
import { weatherTool } from "@/ai/tools";
import { getAuthUser } from "@/lib/db/auth-server";
import { getUserApiKey } from "@/lib/services/api-keys";
import {
  extractTextContent,
  saveAssistantMessage,
  saveUserMessage,
  verifyConversationOwnership,
} from "@/lib/services/messages";
import {
  FREE_DAILY_LIMIT,
  hasRemainingPrompts,
  incrementUsage,
} from "@/lib/services/usage";
import {
  convertToModelMessages,
  stepCountIs,
  streamText,
  type UIMessage,
} from "ai";

export const maxDuration = 60;

export async function POST(req: Request) {
  // Verify authentication
  const user = await getAuthUser();
  if (!user) {
    return new Response(JSON.stringify({ error: "Not authenticated" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  const {
    messages,
    selectedModel,
    conversationId,
  }: {
    messages: UIMessage[];
    selectedModel?: ModelID;
    conversationId: string | null;
  } = await req.json();

  const requestedModel = selectedModel ?? defaultModel;

  // Validate selected model
  if (!MODELS.includes(requestedModel)) {
    return new Response(
      JSON.stringify({ error: `Invalid model: ${requestedModel}` }),
      { status: 400, headers: { "Content-Type": "application/json" } },
    );
  }

  // ── BYOK + usage enforcement ──────────────────────────────────────
  const userApiKey = await getUserApiKey(user.id);
  const hasOwnKey = !!userApiKey;

  // If model requires own key and user doesn't have one, reject
  if (requiresOwnKey(requestedModel) && !hasOwnKey) {
    return new Response(
      JSON.stringify({
        error:
          "This model requires your own API key. Add your OpenRouter key in Settings to use it.",
      }),
      { status: 403, headers: { "Content-Type": "application/json" } },
    );
  }

  // Determine which provider to use
  const useSharedKey = requestedModel === FREE_MODEL && !hasOwnKey;

  // For shared key usage, enforce daily limit
  if (useSharedKey) {
    const canUse = await hasRemainingPrompts(user.id);
    if (!canUse) {
      return new Response(
        JSON.stringify({
          error: `You've used all ${FREE_DAILY_LIMIT} free prompts for today. Add your own OpenRouter API key in Settings to continue chatting!`,
        }),
        { status: 429, headers: { "Content-Type": "application/json" } },
      );
    }
  }

  // Pick the right provider
  const provider = hasOwnKey ? createUserProvider(userApiKey) : model;

  // ── Conversation ownership ────────────────────────────────────────
  if (conversationId) {
    const owns = await verifyConversationOwnership(conversationId, user.id);
    if (!owns) {
      return new Response(JSON.stringify({ error: "Conversation not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    }
  }

  // Save the user's latest message to the database
  const latestMessage = messages[messages.length - 1];
  if (latestMessage.role === "user" && conversationId) {
    const textContent = extractTextContent(latestMessage);
    if (textContent) {
      await saveUserMessage(conversationId, textContent);
    }
  }

  const toolEnabled = supportsTools(requestedModel);

  try {
    const result = streamText({
      model: provider.languageModel(requestedModel),
      system: SYSTEM_PROMPT,
      messages: convertToModelMessages(messages),
      maxRetries: 2,
      ...(toolEnabled
        ? {
            stopWhen: stepCountIs(5),
            tools: {
              getWeather: weatherTool,
            },
          }
        : {}),
      experimental_telemetry: {
        isEnabled: false,
      },
      onFinish: async ({ text }) => {
        // Increment usage counter for shared key usage
        if (useSharedKey) {
          await incrementUsage(user.id);
        }
        if (conversationId && text) {
          await saveAssistantMessage(conversationId, text);
        }
      },
    });

    return result.toUIMessageStreamResponse({
      sendReasoning: true,
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    const isRateLimit =
      errorMessage.includes("429") ||
      errorMessage.toLowerCase().includes("rate") ||
      errorMessage.toLowerCase().includes("limit") ||
      errorMessage.includes("402");
    const isDataPolicy =
      errorMessage.toLowerCase().includes("data policy") ||
      errorMessage.toLowerCase().includes("no endpoints found");

    if (isDataPolicy) {
      return new Response(
        JSON.stringify({
          error:
            'This model requires data sharing. Go to openrouter.ai/settings/privacy and enable it, or switch to "OpenRouter Free".',
        }),
        { status: 403, headers: { "Content-Type": "application/json" } },
      );
    }

    if (isRateLimit) {
      return new Response(
        JSON.stringify({
          error:
            'This model is busy right now. Switch to "OpenRouter Free" — it auto-picks an available model! 🔄',
        }),
        { status: 429, headers: { "Content-Type": "application/json" } },
      );
    }

    return new Response(
      JSON.stringify({ error: errorMessage || "Something went wrong" }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }
}

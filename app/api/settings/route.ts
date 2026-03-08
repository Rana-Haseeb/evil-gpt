import { getAuthUser } from "@/lib/db/auth-server";
import {
  deleteUserApiKey,
  getUserApiKeyHint,
  saveUserApiKey,
} from "@/lib/services/api-keys";
import { FREE_DAILY_LIMIT, getRemainingPrompts } from "@/lib/services/usage";

/**
 * GET /api/settings — returns user's key hint and usage info
 */
export async function GET() {
  const user = await getAuthUser();
  if (!user) {
    return Response.json({ error: "Not authenticated" }, { status: 401 });
  }

  const [keyHint, remaining] = await Promise.all([
    getUserApiKeyHint(user.id),
    getRemainingPrompts(user.id),
  ]);

  return Response.json({
    hasApiKey: !!keyHint,
    keyHint: keyHint ?? null,
    remainingFreePrompts: remaining,
    dailyLimit: FREE_DAILY_LIMIT,
  });
}

/**
 * POST /api/settings — save user's API key
 * Body: { apiKey: string }
 */
export async function POST(req: Request) {
  const user = await getAuthUser();
  if (!user) {
    return Response.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { apiKey } = await req.json();

  if (!apiKey || typeof apiKey !== "string" || !apiKey.startsWith("sk-or-")) {
    return Response.json(
      { error: "Invalid API key. It should start with sk-or-" },
      { status: 400 },
    );
  }

  // Validate the key against OpenRouter
  try {
    const res = await fetch("https://openrouter.ai/api/v1/auth/key", {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    if (!res.ok) {
      return Response.json(
        { error: "This API key is not valid on OpenRouter." },
        { status: 400 },
      );
    }
  } catch {
    return Response.json(
      { error: "Could not validate the API key. Try again." },
      { status: 500 },
    );
  }

  await saveUserApiKey(user.id, apiKey);

  const hint = apiKey.slice(0, 6) + "..." + apiKey.slice(-3);
  return Response.json({ success: true, keyHint: hint });
}

/**
 * DELETE /api/settings — remove user's API key
 */
export async function DELETE() {
  const user = await getAuthUser();
  if (!user) {
    return Response.json({ error: "Not authenticated" }, { status: 401 });
  }

  await deleteUserApiKey(user.id);
  return Response.json({ success: true });
}

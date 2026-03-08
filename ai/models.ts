export const modelRegistry = {
  "openrouter/free": {
    displayName: "OpenRouter Free",
    supportsTools: false,
    requiresOwnKey: false,
  },
  "cognitivecomputations/dolphin-mistral-24b-venice-edition:free": {
    displayName: "Dolphin Mistral 24B",
    supportsTools: false,
    requiresOwnKey: true,
  },
  "meta-llama/llama-3.3-70b-instruct:free": {
    displayName: "Llama 3.3 70B",
    supportsTools: false,
    requiresOwnKey: true,
  },
  "google/gemma-3-27b-it:free": {
    displayName: "Gemma 3 27B",
    supportsTools: false,
    requiresOwnKey: true,
  },
  "qwen/qwen3-coder:free": {
    displayName: "Qwen3 Coder",
    supportsTools: false,
    requiresOwnKey: true,
  },
  "meta-llama/llama-3.2-3b-instruct:free": {
    displayName: "Llama 3.2 3B",
    supportsTools: false,
    requiresOwnKey: true,
  },
  "openai/gpt-oss-120b:free": {
    displayName: "GPT OSS 120B",
    supportsTools: false,
    requiresOwnKey: true,
  },
} as const;

export type ModelID = keyof typeof modelRegistry;

export const MODELS = Object.keys(modelRegistry) as ModelID[];

/** The default (free) model available to everyone */
export const defaultModel: ModelID = "openrouter/free";

/** The only model usable with the shared server key */
export const FREE_MODEL: ModelID = "openrouter/free";

export function supportsTools(modelId: ModelID) {
  return modelRegistry[modelId].supportsTools;
}

export function getDisplayName(modelId: ModelID) {
  return modelRegistry[modelId].displayName;
}

export function requiresOwnKey(modelId: ModelID) {
  return modelRegistry[modelId].requiresOwnKey;
}

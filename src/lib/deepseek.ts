import OpenAI from "openai";
import type { ChatCompletionCreateParamsNonStreaming } from "openai/resources/chat/completions";

/**
 * lib/deepseek.ts
 * Gestionnaire du client DeepSeek (compatible OpenAI SDK) côté serveur.
 */

let deepseekInstance: OpenAI | null = null;

const DEFAULT_FAST_MODEL = "deepseek-v4-flash";
const DEFAULT_PRO_MODEL = "deepseek-v4-pro";

/**
 * Retourne le client DeepSeek initialisé.
 * @throws {Error} Si DEEPSEEK_API_KEY est manquante ou invalide.
 */
export function getDeepSeekClient(): OpenAI {
  const apiKey = process.env.DEEPSEEK_API_KEY;

  if (!apiKey || apiKey === "your_deepseek_api_key_here" || apiKey === "sk-votre-cle-deepseek-ici") {
    throw new Error(
      "Clé API DeepSeek non configurée. Veuillez ajouter votre DEEPSEEK_API_KEY dans un fichier .env.local à la racine du projet."
    );
  }

  const baseURL = process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com";

  if (!deepseekInstance) {
    deepseekInstance = new OpenAI({
      apiKey,
      baseURL,
    });
  }

  return deepseekInstance;
}

function envModel(value: string | undefined, fallback: string): string {
  const trimmed = value?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : fallback;
}

/**
 * Retourne le modèle DeepSeek dédié aux étapes rapides et structurées.
 */
export function getDeepSeekFastModel(): string {
  return envModel(process.env.DEEPSEEK_FAST_MODEL, DEFAULT_FAST_MODEL);
}

/**
 * Retourne le modèle DeepSeek dédié à la rédaction commerciale.
 */
export function getDeepSeekWritingModel(): string {
  return envModel(process.env.DEEPSEEK_WRITING_MODEL, DEFAULT_PRO_MODEL);
}

/**
 * Retourne le modèle DeepSeek dédié au contrôle qualité.
 */
export function getDeepSeekReviewModel(): string {
  return envModel(process.env.DEEPSEEK_REVIEW_MODEL, DEFAULT_PRO_MODEL);
}

export type DeepSeekJsonChatParams = ChatCompletionCreateParamsNonStreaming & {
  /**
   * Le SDK OpenAI JS transmet les champs inconnus présents dans le body.
   * L'équivalent JS du `extra_body` Python est donc d'ajouter `thinking`
   * directement aux paramètres envoyés à DeepSeek.
   */
  thinking: {
    type: "disabled";
  };
};

interface ChatCompletionLike {
  choices?: Array<{
    message?: unknown;
  }>;
}

function contentPartToText(part: unknown): string {
  if (typeof part === "string") return part;
  if (!part || typeof part !== "object") return "";

  const record = part as Record<string, unknown>;
  if (typeof record.text === "string") return record.text;
  if (typeof record.content === "string") return record.content;

  return "";
}

export function getDeepSeekMessageContent(completion: ChatCompletionLike): string | null {
  const message = completion.choices?.[0]?.message;
  const content = message && typeof message === "object"
    ? (message as { content?: unknown }).content
    : undefined;

  if (typeof content === "string") {
    const trimmed = content.trim();
    return trimmed.length > 0 ? trimmed : null;
  }

  if (Array.isArray(content)) {
    const trimmed = content.map(contentPartToText).join("").trim();
    return trimmed.length > 0 ? trimmed : null;
  }

  return null;
}

export function isDeepSeekThinkingDisabled(params: unknown): boolean {
  return Boolean(
    params &&
      typeof params === "object" &&
      (params as Record<string, unknown>).thinking &&
      ((params as Record<string, unknown>).thinking as Record<string, unknown>).type === "disabled",
  );
}

/**
 * DeepSeek expose le mode non-thinking via `extra_body`.
 * Avec le SDK OpenAI JS, les champs additionnels sont envoyés directement dans le
 * body JSON; le cast ci-dessous garde ce champ serveur centralisé et typé.
 */
export function withDeepSeekJsonMode(params: ChatCompletionCreateParamsNonStreaming): DeepSeekJsonChatParams {
  return {
    ...params,
    response_format: {
      type: "json_object",
    },
    thinking: {
      type: "disabled",
    },
  } as DeepSeekJsonChatParams;
}

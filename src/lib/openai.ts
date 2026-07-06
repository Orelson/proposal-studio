import OpenAI from "openai";

/**
 * lib/openai.ts
 * Gestionnaire du client OpenAI côté serveur.
 */

let openaiInstance: OpenAI | null = null;

/**
 * Retourne le client OpenAI initialisé.
 * @throws {Error} Si OPENAI_API_KEY est manquante ou invalide.
 */
export function getOpenAIClient(): OpenAI {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey || apiKey === "your_openai_api_key_here" || apiKey === "sk-votre-cle-ici") {
    throw new Error(
      "Clé API OpenAI non configurée. Veuillez ajouter votre OPENAI_API_KEY dans un fichier .env.local à la racine du projet."
    );
  }

  if (!openaiInstance) {
    openaiInstance = new OpenAI({ apiKey });
  }

  return openaiInstance;
}

/**
 * Retourne le nom du modèle OpenAI configuré (par défaut: gpt-5.4-mini).
 */
export function getOpenAIModel(): string {
  return process.env.OPENAI_MODEL || "gpt-5.4-mini";
}

/**
 * Code serveur uniquement : importé par la route `src/app/api/ai+api.ts`.
 * Ne jamais importer ce fichier depuis un écran ou un composant client.
 *
 * Variables d'environnement (sans préfixe EXPO_PUBLIC_, donc jamais intégrées au bundle) :
 * - AI_API_KEY  : clé du fournisseur (obligatoire) ;
 * - AI_MODEL    : modèle à utiliser (obligatoire) ;
 * - AI_BASE_URL : URL de base compatible OpenAI (défaut : Groq).
 */
import { prompts } from "../services/prompts";
import { AiAction, Note } from "../types/note";

const DEFAULT_BASE_URL = "https://api.groq.com/openai/v1";
const MAX_TAGS = 5;

export class AiProviderError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

function getConfig() {
  const apiKey = process.env.AI_API_KEY?.trim();
  const model = process.env.AI_MODEL?.trim();
  if (!apiKey || !model) {
    throw new AiProviderError("Le serveur IA n'est pas configuré (AI_API_KEY et AI_MODEL).", 503);
  }
  const baseUrl = (process.env.AI_BASE_URL?.trim() || DEFAULT_BASE_URL).replace(/\/+$/, "");
  return { apiKey, model, baseUrl };
}

async function complete(prompt: string): Promise<string> {
  const { apiKey, model, baseUrl } = getConfig();

  let response: Response;
  try {
    response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model, temperature: 0.3, messages: [{ role: "user", content: prompt }] }),
    });
  } catch {
    throw new AiProviderError("Le fournisseur IA est injoignable.", 502);
  }

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      throw new AiProviderError("La clé API du serveur a été refusée par le fournisseur.", 502);
    }
    if (response.status === 429) {
      throw new AiProviderError("Limite du service IA atteinte, réessayez plus tard.", 429);
    }
    throw new AiProviderError(`Le fournisseur IA a répondu avec une erreur (${response.status}).`, 502);
  }

  const data = (await response.json()) as { choices?: { message?: { content?: unknown } }[] };
  const content = data.choices?.[0]?.message?.content;
  if (typeof content !== "string") throw new AiProviderError("La réponse IA est invalide.", 502);
  // Certains modèles de raisonnement renvoient leur réflexion entre balises <think>.
  return content.replace(/<think>[\s\S]*?<\/think>/g, "").trim();
}

function parseTags(raw: string): string[] {
  const match = raw.match(/\[[\s\S]*\]/);
  let parsed: unknown;
  try {
    parsed = JSON.parse(match ? match[0] : raw);
  } catch {
    throw new AiProviderError("La réponse des tags est invalide.", 502);
  }
  if (!Array.isArray(parsed)) throw new AiProviderError("La réponse des tags est invalide.", 502);
  return parsed
    .filter((tag): tag is string => typeof tag === "string")
    .map((tag) => tag.trim().replace(/^#/, "").toLowerCase())
    .filter((tag, index, tags) => tag.length > 0 && tags.indexOf(tag) === index)
    .slice(0, MAX_TAGS);
}

export async function generate(
  action: AiAction,
  note: Pick<Note, "title" | "content">,
): Promise<string | string[]> {
  const raw = await complete(prompts[action](note));
  return action === "summary" ? raw : parseTags(raw);
}

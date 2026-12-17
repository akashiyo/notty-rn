import { AiAction, AiProposal, Note } from "../types/note";
import { prompts } from "./prompts";

/**
 * Service IA de Notty, avec deux modes choisis par `EXPO_PUBLIC_AI_MODE` :
 *
 * - `mock` (par défaut, aucune clé ni réseau requis) : réponses déterministes
 *   et volontairement naïves, utiles pour développer et faire une démo hors ligne.
 *     - résumé : les 35 premiers mots de la note (suivis de « … » si elle est plus longue) ;
 *     - tags : les 5 premiers mots distincts d'au moins 5 caractères, en minuscules.
 *
 * - `api` : appel d'un fournisseur compatible OpenAI (`/chat/completions`).
 *     - `EXPO_PUBLIC_AI_API_KEY`  : clé du fournisseur (obligatoire) ;
 *     - `EXPO_PUBLIC_AI_MODEL`    : modèle à utiliser (obligatoire) ;
 *     - `EXPO_PUBLIC_AI_BASE_URL` : URL de base de l'API (défaut : Groq).
 *
 * Les variables `EXPO_PUBLIC_*` sont inlinées dans le bundle : la clé est lisible
 * par quiconque récupère l'application. À réserver au développement.
 */
export type AiMode = "mock" | "api";

const DEFAULT_BASE_URL = "https://api.groq.com/openai/v1";
const MOCK_SUMMARY_WORDS = 35;
const MOCK_TAG_COUNT = 5;
const MOCK_TAG_MIN_LENGTH = 5;
const MAX_TAGS = 5;

// Expo n'inline que les accès statiques `process.env.EXPO_PUBLIC_X` (pas de destructuration).
const config = {
  mode: process.env.EXPO_PUBLIC_AI_MODE?.trim().toLowerCase() === "api" ? "api" : "mock",
  apiKey: process.env.EXPO_PUBLIC_AI_API_KEY?.trim() ?? "",
  model: process.env.EXPO_PUBLIC_AI_MODEL?.trim() ?? "",
  baseUrl: (process.env.EXPO_PUBLIC_AI_BASE_URL?.trim() || DEFAULT_BASE_URL).replace(/\/+$/, ""),
} satisfies { mode: AiMode; apiKey: string; model: string; baseUrl: string };

export const aiMode: AiMode = config.mode;

// ---------- Mode mock ----------

function mockSummary(note: Note): string {
  const words = note.content.trim().split(/\s+/).filter(Boolean);
  const excerpt = words.slice(0, MOCK_SUMMARY_WORDS).join(" ");
  return `${excerpt}${words.length > MOCK_SUMMARY_WORDS ? "…" : ""}`;
}

function mockTags(note: Note): string[] {
  return note.content
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .split(/\s+/)
    .filter((word) => word.length >= MOCK_TAG_MIN_LENGTH)
    .filter((word, index, words) => words.indexOf(word) === index)
    .slice(0, MOCK_TAG_COUNT);
}

async function runMock(note: Note, action: AiAction): Promise<string | string[]> {
  await new Promise((resolve) => setTimeout(resolve, 350));
  return action === "summary" ? mockSummary(note) : mockTags(note);
}

// ---------- Mode API ----------

async function callApi(prompt: string): Promise<string> {
  if (!config.apiKey || !config.model) {
    throw new Error("Mode API : définissez EXPO_PUBLIC_AI_API_KEY et EXPO_PUBLIC_AI_MODEL dans votre .env.");
  }

  let response: Response;
  try {
    response = await fetch(`${config.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: config.model,
        temperature: 0.3,
        messages: [{ role: "user", content: prompt }],
      }),
    });
  } catch {
    throw new Error("Impossible de joindre le service IA. Vérifiez votre connexion.");
  }

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) throw new Error("Clé API IA refusée.");
    if (response.status === 429) throw new Error("Limite du service IA atteinte, réessayez plus tard.");
    throw new Error(`Le service IA a répondu avec une erreur (${response.status}).`);
  }

  const data = (await response.json()) as { choices?: { message?: { content?: unknown } }[] };
  const content = data.choices?.[0]?.message?.content;
  if (typeof content !== "string") throw new Error("La réponse IA est invalide.");
  // Certains modèles de raisonnement renvoient leur réflexion entre balises <think>.
  return content.replace(/<think>[\s\S]*?<\/think>/g, "").trim();
}

function parseTags(raw: string): string[] {
  const match = raw.match(/\[[\s\S]*\]/);
  let parsed: unknown;
  try {
    parsed = JSON.parse(match ? match[0] : raw);
  } catch {
    throw new Error("La réponse des tags est invalide.");
  }
  if (!Array.isArray(parsed)) throw new Error("La réponse des tags est invalide.");
  return parsed
    .filter((tag): tag is string => typeof tag === "string")
    .map((tag) => tag.trim().replace(/^#/, "").toLowerCase())
    .filter((tag, index, tags) => tag.length > 0 && tags.indexOf(tag) === index)
    .slice(0, MAX_TAGS);
}

async function runApi(note: Note, action: AiAction): Promise<string | string[]> {
  const raw = await callApi(prompts[action](note));
  return action === "summary" ? raw : parseTags(raw);
}

// ---------- Point d'entrée ----------

export async function runAiAction(note: Note, action: AiAction): Promise<AiProposal> {
  if (!note.content.trim()) throw new Error("Ajoutez du contenu avant de lancer une action IA.");

  const value = config.mode === "api" ? await runApi(note, action) : await runMock(note, action);

  if (action === "summary") {
    if (typeof value !== "string" || !value.trim()) throw new Error("La réponse IA est vide.");
    return { action, value: value.trim() };
  }

  if (!Array.isArray(value) || value.length === 0) {
    throw new Error("Aucun tag pertinent n'a été trouvé.");
  }
  return { action, value };
}

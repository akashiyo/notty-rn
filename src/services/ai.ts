import { AiAction, AiProposal, Note } from "../types/note";

/**
 * Service IA côté client, avec deux modes choisis par `EXPO_PUBLIC_AI_MODE` :
 *
 * - `mock` (par défaut, aucune clé ni réseau requis) : réponses déterministes
 *   et volontairement naïves, utiles pour développer et faire une démo hors ligne.
 *     - résumé : les 35 premiers mots de la note (suivis de « … » si elle est plus longue) ;
 *     - tags : les 5 premiers mots distincts d'au moins 5 caractères, en minuscules.
 *
 * - `api` : la note est envoyée au proxy `POST /api/ai` (route `src/app/api/ai+api.ts`),
 *   qui appelle le fournisseur avec une clé gardée côté serveur (`AI_API_KEY`).
 *   L'application ne contient jamais la clé.
 */
export type AiMode = "mock" | "api";

const MOCK_SUMMARY_WORDS = 35;
const MOCK_TAG_COUNT = 5;
const MOCK_TAG_MIN_LENGTH = 5;
const PROXY_PATH = "/api/ai";

// Expo n'inline que les accès statiques `process.env.EXPO_PUBLIC_X` (pas de destructuration).
export const aiMode: AiMode =
  process.env.EXPO_PUBLIC_AI_MODE?.trim().toLowerCase() === "api" ? "api" : "mock";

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

async function runMock(note: Note, action: AiAction): Promise<unknown> {
  await new Promise((resolve) => setTimeout(resolve, 350));
  return action === "summary" ? mockSummary(note) : mockTags(note);
}

// ---------- Mode API (via le proxy serveur) ----------

async function runApi(note: Note, action: AiAction): Promise<unknown> {
  let response: Response;
  try {
    // URL relative : résolue vers le serveur de dev en développement,
    // et vers l'`origin` du plugin expo-router en production.
    response = await fetch(PROXY_PATH, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, title: note.title, content: note.content }),
    });
  } catch {
    throw new Error("Impossible de joindre le serveur IA. Vérifiez votre connexion.");
  }

  const data = (await response.json().catch(() => null)) as { value?: unknown; error?: unknown } | null;
  if (!response.ok) {
    throw new Error(typeof data?.error === "string" ? data.error : `Le serveur IA a échoué (${response.status}).`);
  }
  return data?.value;
}

// ---------- Point d'entrée ----------

export async function runAiAction(note: Note, action: AiAction): Promise<AiProposal> {
  if (!note.content.trim()) throw new Error("Ajoutez du contenu avant de lancer une action IA.");

  const value = aiMode === "api" ? await runApi(note, action) : await runMock(note, action);

  if (action === "summary") {
    if (typeof value !== "string" || !value.trim()) throw new Error("La réponse IA est vide.");
    return { action, value: value.trim() };
  }

  if (!Array.isArray(value) || !value.every((tag) => typeof tag === "string") || value.length === 0) {
    throw new Error("Aucun tag pertinent n'a été trouvé.");
  }
  return { action, value };
}

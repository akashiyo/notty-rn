import { AiProviderError, generate } from "../../server/aiProvider";

// Proxy IA : le client envoie la note, le serveur appelle le fournisseur avec sa clé.
// La clé ne quitte jamais le serveur.

const MAX_TITLE_LENGTH = 200;
const MAX_CONTENT_LENGTH = 20_000;

function error(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return error("Corps de requête JSON invalide.", 400);
  }

  const { action, title, content } = (body ?? {}) as Record<string, unknown>;
  if (action !== "summary" && action !== "tags") return error("Action inconnue.", 400);
  if (typeof content !== "string" || !content.trim()) return error("La note est vide.", 400);
  if (content.length > MAX_CONTENT_LENGTH) return error("La note est trop longue pour l'IA.", 413);
  const safeTitle = typeof title === "string" ? title.slice(0, MAX_TITLE_LENGTH) : "";

  try {
    const value = await generate(action, { title: safeTitle, content });
    return Response.json({ value });
  } catch (cause) {
    if (cause instanceof AiProviderError) return error(cause.message, cause.status);
    return error("Erreur interne du serveur IA.", 500);
  }
}

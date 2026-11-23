import { AiAction, AiProposal, Note } from "../types/note";
import { prompts } from "./prompts";

function getSummary(note: Note): string {
  const words = note.content.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) throw new Error("Impossible de résumer une note vide.");
  const excerpt = words.slice(0, 35).join(" ");
  return `${excerpt}${words.length > 35 ? "…" : ""}`;
}

function getTags(note: Note): string[] {
  const tags = note.content
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .split(/\s+/)
    .filter((word) => word.length >= 5)
    .filter((word, index, words) => words.indexOf(word) === index)
    .slice(0, 5);
  if (tags.length === 0) throw new Error("Aucun tag pertinent n'a été trouvé.");
  return tags;
}

export async function runAiAction(note: Note, action: AiAction): Promise<AiProposal> {
  if (!note.content.trim()) throw new Error("Ajoutez du contenu avant de lancer une action IA.");

  // Keep the mock provider deterministic until a real provider is configured.
  void prompts[action](note);
  await new Promise((resolve) => setTimeout(resolve, 350));

  if (action === "summary") {
    const value = getSummary(note);
    if (!value.trim()) throw new Error("La réponse IA est vide.");
    return { action, value };
  }

  const value = getTags(note);
  if (!Array.isArray(value) || value.length === 0) {
    throw new Error("La réponse des tags est invalide.");
  }
  return { action, value };
}

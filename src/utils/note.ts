import { Note } from "../types/note";

export function createNote(title: string, content: string): Note {
  const now = new Date().toISOString();
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    title: title.trim() || "Sans titre",
    content: content.trim(),
    createdAt: now,
    updatedAt: now,
  };
}

export function formatDate(value: string): string {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export function getExcerpt(note: Note): string {
  const content = note.summary?.trim() || note.content.trim();
  return content.length > 120 ? `${content.slice(0, 120)}…` : content || "Note vide";
}

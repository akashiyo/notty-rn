import AsyncStorage from "@react-native-async-storage/async-storage";

import { Note } from "../types/note";

const NOTES_STORAGE_KEY = "@notty/notes";

function isNote(value: unknown): value is Note {
  if (!value || typeof value !== "object") return false;
  const note = value as Record<string, unknown>;
  return (
    typeof note.id === "string" &&
    typeof note.title === "string" &&
    typeof note.content === "string" &&
    typeof note.createdAt === "string" &&
    typeof note.updatedAt === "string" &&
    (note.summary === undefined || typeof note.summary === "string") &&
    (note.tags === undefined ||
      (Array.isArray(note.tags) && note.tags.every((tag) => typeof tag === "string")))
  );
}

export async function loadNotes(): Promise<Note[]> {
  const serialized = await AsyncStorage.getItem(NOTES_STORAGE_KEY);
  if (!serialized) return [];

  const parsed: unknown = JSON.parse(serialized);
  if (!Array.isArray(parsed)) {
    throw new Error("Les notes enregistrées sont invalides.");
  }

  return parsed.filter(isNote).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function saveNotes(notes: Note[]): Promise<void> {
  await AsyncStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
}

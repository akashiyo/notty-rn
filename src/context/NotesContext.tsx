import { createContext, PropsWithChildren, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { createNote } from "../utils/note";
import { Note } from "../types/note";
import { loadNotes, saveNotes } from "../services/storage";

type NotesContextValue = {
  notes: Note[];
  isLoading: boolean;
  error: string | null;
  addNote: (title: string, content: string) => Promise<Note>;
  updateNote: (note: Note) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;
};

const NotesContext = createContext<NotesContextValue | null>(null);

export function NotesProvider({ children }: PropsWithChildren) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadNotes()
      .then(setNotes)
      .catch(() => setError("Impossible de charger les notes."))
      .finally(() => setIsLoading(false));
  }, []);

  const persist = useCallback(async (nextNotes: Note[]) => {
    await saveNotes(nextNotes);
    setNotes(nextNotes);
    setError(null);
  }, []);

  const addNote = useCallback(async (title: string, content: string) => {
    const note = createNote(title, content);
    await persist([note, ...notes]);
    return note;
  }, [notes, persist]);

  const updateNote = useCallback(async (note: Note) => {
    await persist(notes.map((current) => (current.id === note.id ? note : current)));
  }, [notes, persist]);

  const deleteNote = useCallback(async (id: string) => {
    await persist(notes.filter((note) => note.id !== id));
  }, [notes, persist]);

  const value = useMemo(
    () => ({ notes, isLoading, error, addNote, updateNote, deleteNote }),
    [notes, isLoading, error, addNote, updateNote, deleteNote],
  );

  return <NotesContext.Provider value={value}>{children}</NotesContext.Provider>;
}

export function useNotes() {
  const value = useContext(NotesContext);
  if (!value) throw new Error("useNotes doit être utilisé dans NotesProvider.");
  return value;
}

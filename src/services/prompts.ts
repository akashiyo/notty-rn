import { Note } from "../types/note";

export const prompts = {
  summary: (note: Note) =>
    `Résume la note suivante en trois phrases maximum. Réponds uniquement avec le résumé.\n\n${note.content}`,
  tags: (note: Note) =>
    `Propose jusqu'à cinq tags courts pour cette note. Réponds sous forme de liste JSON de chaînes.\n\n${note.content}`,
};

import { Note } from "../types/note";

type NoteInput = Pick<Note, "title" | "content">;

function formatNote(note: NoteInput): string {
  return `Titre : ${note.title}\n\nContenu :\n${note.content}`;
}

export const prompts = {
  summary: (note: NoteInput) =>
    "Résume la note suivante en trois phrases maximum, dans la langue de la note. " +
    "Reformule avec tes propres mots, ne recopie pas le texte. " +
    "Réponds uniquement avec le résumé, sans introduction ni mise en forme.\n\n" +
    formatNote(note),
  tags: (note: NoteInput) =>
    "Propose entre 1 et 5 tags courts (un ou deux mots, en minuscules, sans #) qui décrivent " +
    "les thèmes de la note suivante, dans la langue de la note. " +
    'Réponds uniquement avec un tableau JSON de chaînes, sans aucun texte autour. Exemple : ["voyage", "budget"]\n\n' +
    formatNote(note),
};

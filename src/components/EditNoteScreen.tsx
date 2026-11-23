import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput } from "react-native";

import { useNotes } from "../context/NotesContext";
import { Note } from "../types/note";

export default function EditNoteScreen({ noteId }: { noteId?: string }) {
  const { notes } = useNotes();
  const existingNote = notes.find((note) => note.id === noteId);
  return <EditNoteForm key={existingNote?.id ?? "new"} existingNote={existingNote} />;
}

function EditNoteForm({ existingNote }: { existingNote?: Note }) {
  const { addNote, updateNote } = useNotes();
  const [title, setTitle] = useState(existingNote?.title ?? "");
  const [content, setContent] = useState(existingNote?.content ?? "");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSave() {
    if (!content.trim()) {
      setError("Une note doit contenir du texte.");
      return;
    }
    setIsSaving(true);
    setError(null);
    try {
      if (existingNote) {
        await updateNote({
          ...existingNote,
          title: title.trim() || "Sans titre",
          content: content.trim(),
          updatedAt: new Date().toISOString(),
        });
        router.replace(`/note/${existingNote.id}`);
      } else {
        const note = await addNote(title, content);
        router.replace(`/note/${note.id}`);
      }
    } catch {
      setError("La note n'a pas pu être enregistrée.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.label}>Titre</Text>
      <TextInput
        accessibilityLabel="Titre de la note"
        placeholder="Sans titre"
        placeholderTextColor="#8c8c96"
        value={title}
        onChangeText={setTitle}
        style={styles.titleInput}
      />
      <Text style={styles.label}>Contenu</Text>
      <TextInput
        accessibilityLabel="Contenu de la note"
        placeholder="Écrivez votre idée..."
        placeholderTextColor="#8c8c96"
        value={content}
        onChangeText={setContent}
        multiline
        textAlignVertical="top"
        style={styles.contentInput}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Pressable style={styles.saveButton} onPress={handleSave} disabled={isSaving}>
        {isSaving ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveText}>Enregistrer</Text>}
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: "#f7f6fb", flexGrow: 1, padding: 20 },
  label: { color: "#666572", fontSize: 13, fontWeight: "700", marginBottom: 8, marginTop: 12, textTransform: "uppercase" },
  titleInput: { backgroundColor: "#fff", borderColor: "#e5e2ef", borderRadius: 14, borderWidth: 1, color: "#16151d", fontSize: 22, fontWeight: "700", padding: 15 },
  contentInput: { backgroundColor: "#fff", borderColor: "#e5e2ef", borderRadius: 14, borderWidth: 1, color: "#33323d", fontSize: 17, height: 260, lineHeight: 25, padding: 15 },
  error: { color: "#b42318", marginTop: 12 },
  saveButton: { alignItems: "center", backgroundColor: "#5b4bdb", borderRadius: 14, marginTop: 24, padding: 16 },
  saveText: { color: "#fff", fontSize: 16, fontWeight: "700" },
});

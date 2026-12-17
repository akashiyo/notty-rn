import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, TextInput } from "react-native";

import { useNotes } from "../context/NotesContext";
import { runAiAction } from "../services/ai";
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
  const willRegenerateSummary =
    Boolean(existingNote?.summary) && content.trim() !== existingNote?.content;

  async function handleSave() {
    if (!content.trim()) {
      setError("Une note doit contenir du texte.");
      return;
    }
    setIsSaving(true);
    setError(null);
    try {
      if (existingNote) {
        const editedNote: Note = {
          ...existingNote,
          title: title.trim() || "Sans titre",
          content: content.trim(),
          updatedAt: new Date().toISOString(),
        };
        let summaryFailed = false;
        if (willRegenerateSummary) {
          // The accepted summary no longer matches the edited content: regenerate it.
          try {
            const proposal = await runAiAction(editedNote, "summary");
            if (proposal.action === "summary") editedNote.summary = proposal.value;
          } catch {
            editedNote.summary = undefined;
            summaryFailed = true;
          }
        }
        await updateNote(editedNote);
        router.replace(`/note/${existingNote.id}`);
        if (summaryFailed) {
          Alert.alert(
            "Résumé non régénéré",
            "La note a été enregistrée, mais le résumé n'a pas pu être régénéré. Relancez « Résumer » depuis la note.",
          );
        }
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
      {willRegenerateSummary ? (
        <Text style={styles.notice}>
          Le contenu a changé : le résumé IA sera régénéré automatiquement à l&apos;enregistrement.
        </Text>
      ) : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Pressable style={styles.saveButton} onPress={handleSave} disabled={isSaving}>
        {isSaving ? (
          <>
            <ActivityIndicator color="#fff" />
            {willRegenerateSummary ? <Text style={styles.savingText}>Régénération du résumé…</Text> : null}
          </>
        ) : (
          <Text style={styles.saveText}>Enregistrer</Text>
        )}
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
  notice: { backgroundColor: "#ebe9ff", borderRadius: 10, color: "#4b3cc4", fontSize: 14, lineHeight: 20, marginTop: 12, padding: 12 },
  savingText: { color: "#fff", fontSize: 13, marginTop: 6 },
  saveButton: { alignItems: "center", backgroundColor: "#5b4bdb", borderRadius: 14, marginTop: 24, padding: 16 },
  saveText: { color: "#fff", fontSize: 16, fontWeight: "700" },
});

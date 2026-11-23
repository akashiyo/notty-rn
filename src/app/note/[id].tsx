import { Link, router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { runAiAction } from "../../services/ai";
import { useNotes } from "../../context/NotesContext";
import { AiAction, AiProposal } from "../../types/note";
import { formatDate } from "../../utils/note";

export default function NoteDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { notes, updateNote, deleteNote } = useNotes();
  const note = notes.find((item) => item.id === id);
  const [busyAction, setBusyAction] = useState<AiAction | null>(null);
  const [proposal, setProposal] = useState<AiProposal | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!note) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>Note introuvable</Text>
        <Link href="/" style={styles.link}>Retour aux notes</Link>
      </View>
    );
  }
  const selectedNote = note;

  async function handleAiAction(action: AiAction) {
    setBusyAction(action);
    setError(null);
    setProposal(null);
    try {
      setProposal(await runAiAction(selectedNote, action));
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : "L'action IA a échoué.");
    } finally {
      setBusyAction(null);
    }
  }

  function confirmDelete() {
    Alert.alert("Supprimer cette note ?", "Cette action est irréversible.", [
      { text: "Annuler", style: "cancel" },
      {
        text: "Supprimer",
        style: "destructive",
        onPress: () =>
          deleteNote(selectedNote.id)
            .then(() => router.replace("/"))
            .catch(() => setError("La suppression a échoué.")),
      },
    ]);
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.date}>Modifiée le {formatDate(selectedNote.updatedAt)}</Text>
      <Text style={styles.title}>{selectedNote.title}</Text>
      <Text style={styles.content}>{selectedNote.content || "Cette note est vide."}</Text>
      {selectedNote.tags?.length ? <Text style={styles.tags}>{selectedNote.tags.map((tag) => `#${tag}`).join("  ")}</Text> : null}

      <View style={styles.actions}>
        <Text style={styles.sectionTitle}>Assistant IA</Text>
        <View style={styles.actionRow}>
          <Pressable style={styles.actionButton} onPress={() => handleAiAction("summary")} disabled={busyAction !== null}>
            {busyAction === "summary" ? <ActivityIndicator color="#5b4bdb" /> : <Text style={styles.actionText}>Résumer</Text>}
          </Pressable>
          <Pressable style={styles.actionButton} onPress={() => handleAiAction("tags")} disabled={busyAction !== null}>
            {busyAction === "tags" ? <ActivityIndicator color="#5b4bdb" /> : <Text style={styles.actionText}>Proposer des tags</Text>}
          </Pressable>
        </View>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {proposal ? (
          <AiProposalCard
            proposal={proposal}
            onAccept={() => {
              const nextNote = {
                ...selectedNote,
                ...(proposal.action === "summary"
                  ? { content: proposal.value }
                  : { tags: proposal.value }),
                updatedAt: new Date().toISOString(),
              };
              updateNote(nextNote)
                .then(() => setProposal(null))
                .catch(() => setError("La proposition n'a pas pu être enregistrée."));
            }}
            onReject={() => setProposal(null)}
          />
        ) : null}
      </View>

      <Link href={`/edit/${selectedNote.id}`} asChild>
        <Pressable style={styles.primaryButton}><Text style={styles.primaryText}>Modifier la note</Text></Pressable>
      </Link>
      <Pressable style={styles.deleteButton} onPress={confirmDelete}><Text style={styles.deleteText}>Supprimer</Text></Pressable>
    </ScrollView>
  );
}

function AiProposalCard({
  proposal,
  onAccept,
  onReject,
}: {
  proposal: AiProposal;
  onAccept: () => void;
  onReject: () => void;
}) {
  return (
    <View style={styles.proposal}>
      <Text style={styles.proposalTitle}>{proposal.action === "summary" ? "Résumé proposé" : "Tags proposés"}</Text>
      <Text style={styles.proposalContent}>{proposal.action === "summary" ? proposal.value : proposal.value.map((tag) => `#${tag}`).join("  ")}</Text>
      <View style={styles.proposalActions}>
        <Pressable onPress={onAccept}><Text style={styles.accept}>Accepter</Text></Pressable>
        <Pressable onPress={onReject}><Text style={styles.reject}>Refuser</Text></Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: "#f7f6fb", flexGrow: 1 },
  center: { alignItems: "center", flex: 1, justifyContent: "center", padding: 20 },
  date: { color: "#8c8c96", fontSize: 13, marginBottom: 12 },
  title: { color: "#16151d", fontSize: 30, fontWeight: "800", marginBottom: 20 },
  content: { color: "#33323d", fontSize: 17, lineHeight: 28, minHeight: 160 },
  tags: { color: "#4b3cc4", fontSize: 14, fontWeight: "700", marginTop: 16 },
  actions: { borderTopColor: "#e5e2ef", borderTopWidth: 1, marginTop: 24, paddingTop: 20 },
  sectionTitle: { color: "#16151d", fontSize: 18, fontWeight: "700", marginBottom: 12 },
  actionRow: { flexDirection: "row", gap: 10 },
  actionButton: { alignItems: "center", backgroundColor: "#ebe9ff", borderRadius: 12, flex: 1, justifyContent: "center", minHeight: 46, padding: 10 },
  actionText: { color: "#4b3cc4", fontWeight: "700", textAlign: "center" },
  proposal: { backgroundColor: "#fff", borderColor: "#d8d1ff", borderRadius: 14, borderWidth: 1, marginTop: 16, padding: 16 },
  proposalTitle: { color: "#4b3cc4", fontWeight: "700", marginBottom: 8 },
  proposalContent: { color: "#33323d", fontSize: 15, lineHeight: 22 },
  proposalActions: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", marginTop: 14 },
  accepted: { color: "#6d6a78", fontSize: 12 },
  accept: { color: "#16803c", fontWeight: "700" },
  reject: { color: "#b42318", fontWeight: "700" },
  primaryButton: { alignItems: "center", backgroundColor: "#5b4bdb", borderRadius: 14, marginTop: 28, padding: 16 },
  primaryText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  deleteButton: { alignItems: "center", padding: 16 },
  deleteText: { color: "#b42318", fontWeight: "700" },
  error: { color: "#b42318", marginTop: 12 },
  link: { color: "#5b4bdb", fontWeight: "700", marginTop: 12 },
});

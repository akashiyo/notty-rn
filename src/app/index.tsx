import { Link } from "expo-router";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { useNotes } from "../context/NotesContext";
import { formatDate, getExcerpt } from "../utils/note";

export default function HomeScreen() {
  const { notes, isLoading, error } = useNotes();
  const [query, setQuery] = useState("");
  const filteredNotes = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return notes;
    return notes.filter(
      (note) =>
        note.title.toLowerCase().includes(normalized) ||
        note.content.toLowerCase().includes(normalized) ||
        note.tags?.some((tag) => tag.toLowerCase().includes(normalized)),
    );
  }, [notes, query]);

  return (
    <View style={styles.container}>
      <View style={styles.heading}>
        <View>
          <Text style={styles.eyebrow}>CARNET INTELLIGENT</Text>
          <Text style={styles.title}>Mes notes</Text>
        </View>
        <Link href="/edit/new" asChild>
          <Pressable style={styles.addButton}>
            <Text style={styles.addButtonText}>+</Text>
          </Pressable>
        </Link>
      </View>
      <TextInput
        accessibilityLabel="Rechercher une note"
        placeholder="Rechercher dans vos notes"
        placeholderTextColor="#8c8c96"
        value={query}
        onChangeText={setQuery}
        style={styles.search}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {isLoading ? (
        <ActivityIndicator color="#5b4bdb" style={styles.loader} />
      ) : (
        <FlatList
          data={filteredNotes}
          keyExtractor={(item) => item.id}
          contentContainerStyle={filteredNotes.length === 0 ? styles.emptyList : styles.list}
          renderItem={({ item }) => (
            <Link href={`/note/${item.id}`} asChild>
              <Pressable style={styles.card}>
                <View style={styles.cardTop}>
                  <Text style={styles.cardTitle} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text style={styles.date}>{formatDate(item.updatedAt)}</Text>
                </View>
                <Text style={styles.excerpt} numberOfLines={2}>
                  {getExcerpt(item)}
                </Text>
                {item.tags?.length ? (
                  <Text style={styles.tags} numberOfLines={1}>
                    {item.tags.map((tag) => `#${tag}`).join("  ")}
                  </Text>
                ) : null}
              </Pressable>
            </Link>
          )}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyTitle}>{query ? "Aucun résultat" : "Votre carnet est vide"}</Text>
              <Text style={styles.emptyText}>
                {query ? "Essayez un autre mot-clé." : "Créez votre première note pour commencer."}
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f7f6fb", padding: 20 },
  heading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 20 },
  eyebrow: { color: "#5b4bdb", fontSize: 12, fontWeight: "700", letterSpacing: 1.2 },
  title: { color: "#16151d", fontSize: 32, fontWeight: "800", marginTop: 4 },
  addButton: { width: 48, height: 48, borderRadius: 24, backgroundColor: "#5b4bdb", alignItems: "center", justifyContent: "center" },
  addButtonText: { color: "#fff", fontSize: 30, fontWeight: "300", lineHeight: 32 },
  search: { backgroundColor: "#fff", borderColor: "#e5e2ef", borderRadius: 14, borderWidth: 1, color: "#16151d", fontSize: 16, paddingHorizontal: 16, paddingVertical: 13, marginBottom: 16 },
  list: { gap: 12, paddingBottom: 24 },
  emptyList: { flexGrow: 1, justifyContent: "center" },
  card: { backgroundColor: "#fff", borderRadius: 18, padding: 18, borderWidth: 1, borderColor: "#ebe9f2" },
  cardTop: { flexDirection: "row", justifyContent: "space-between", gap: 12, marginBottom: 10 },
  cardTitle: { color: "#16151d", flex: 1, fontSize: 18, fontWeight: "700" },
  date: { color: "#8c8c96", fontSize: 12 },
  excerpt: { color: "#666572", fontSize: 14, lineHeight: 21 },
  tags: { color: "#4b3cc4", fontSize: 12, fontWeight: "700", marginTop: 10 },
  empty: { alignItems: "center", padding: 24 },
  emptyTitle: { color: "#16151d", fontSize: 20, fontWeight: "700", textAlign: "center" },
  emptyText: { color: "#666572", fontSize: 15, marginTop: 8, textAlign: "center" },
  error: { color: "#b42318", marginBottom: 12 },
  loader: { marginTop: 40 },
});

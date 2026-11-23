import { useLocalSearchParams } from "expo-router";

import EditNoteScreen from "../../components/EditNoteScreen";

export default function ExistingNoteScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <EditNoteScreen noteId={id} />;
}

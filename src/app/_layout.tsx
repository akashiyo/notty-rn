import * as SplashScreen from "expo-splash-screen";
import { Stack } from "expo-router";
import { useEffect } from "react";

import { NotesProvider } from "../context/NotesContext";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  return (
    <NotesProvider>
      <Stack screenOptions={{ headerBackTitle: "Retour" }}>
        <Stack.Screen name="index" options={{ title: "Notty" }} />
        <Stack.Screen name="note/[id]" options={{ title: "Note" }} />
        <Stack.Screen name="edit/[id]" options={{ title: "Modifier" }} />
        <Stack.Screen name="edit/new" options={{ title: "Nouvelle note" }} />
      </Stack>
    </NotesProvider>
  );
}

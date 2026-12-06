import {
  SessionProvider,
  useSession,
} from "@/features/account/internal/session";
import { BootErrorScreen } from "@/features/shared/layout/LoadingScreen";
import { STACK_OPTIONS } from "@/features/navigation/stackOptions";
import {
  Outfit_300Light,
  Outfit_400Regular,
  Outfit_500Medium,
  Outfit_600SemiBold,
  useFonts,
} from "@expo-google-fonts/outfit";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import "../../global.css";

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <SessionProvider>
      <RootNavigator />
    </SessionProvider>
  );
}

function RootNavigator() {
  const session = useSession();
  const [loaded, error] = useFonts({
    Outfit_300Light,
    Outfit_400Regular,
    Outfit_500Medium,
    Outfit_600SemiBold,
  });

  // El splash cubre también la migración y la restauración de la sesión.
  const ready = (loaded || !!error) && session.status !== "loading";
  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;
  if (session.status === "error") {
    return <BootErrorScreen onRetry={session.retry} />;
  }

  const { status } = session;
  const pending =
    session.status === "signed-in" && session.account.mustChangePassword;

  return (
    <Stack screenOptions={STACK_OPTIONS}>
      <Stack.Screen name="index" />
      <Stack.Protected
        guard={status === "setup" || status === "signed-out" || pending}
      >
        <Stack.Screen name="(public)" />
      </Stack.Protected>
      <Stack.Protected guard={status === "signed-in" && !pending}>
        <Stack.Screen name="(app)" />
      </Stack.Protected>
    </Stack>
  );
}

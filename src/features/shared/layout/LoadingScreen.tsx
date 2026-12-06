import { Button, Skeleton, Surface, Text } from "@/features/shared/components";
import { useLayoutMode } from "@/features/shared/hooks/useLayoutMode";
import { cn, colors, useTone } from "@/features/shared/theme";
import { useRouter } from "expo-router";
import { ActivityIndicator, View } from "react-native";

export function LoadingScreen({ message }: { message?: string }) {
  const t = useTone();
  return (
    <View className="flex-1 items-center justify-center gap-4">
      <ActivityIndicator size="large" color={colors[t.icon]} />
      {message ? <Text>{message}</Text> : null}
    </View>
  );
}

const panel = (rows: number) => (
  <Surface className="gap-4 p-6">
    <Skeleton className="h-4 w-40" />
    {Array.from({ length: rows }, (_, i) => (
      <Skeleton key={i} className={i % 2 ? "w-2/3" : "w-5/6"} />
    ))}
  </Surface>
);

/** Placeholder de una pantalla de detalle mientras llegan sus datos. */
export function DetailSkeleton() {
  const { isExpanded } = useLayoutMode();
  return (
    <>
      <View className="gap-2">
        <Skeleton className="h-7 w-72" />
        <Skeleton className="w-48" />
      </View>
      <View className={cn("gap-6", isExpanded && "flex-row items-start")}>
        <View className={cn(isExpanded && "flex-1")}>{panel(6)}</View>
        <View className={cn(isExpanded && "flex-1")}>{panel(4)}</View>
      </View>
    </>
  );
}

export function LoadErrorScreen({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  const router = useRouter();
  return (
    <View className="flex-1 items-center justify-center gap-4 p-6">
      <Text variant="section">{message}</Text>
      <View className="flex-row gap-3">
        <Button title="Volver" variant="soft" onPress={() => router.back()} />
        <Button title="Reintentar" onPress={onRetry} />
      </View>
    </View>
  );
}

export function BootErrorScreen({ onRetry }: { onRetry: () => void }) {
  return (
    <View className="flex-1 items-center justify-center gap-4 p-6">
      <Text variant="section">No se pudo iniciar la aplicación</Text>
      <Text>Ocurrió un error al preparar la base de datos.</Text>
      <Button title="Reintentar" onPress={onRetry} />
    </View>
  );
}

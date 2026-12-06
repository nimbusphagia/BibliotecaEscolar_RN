import { useEffect } from "react";
import { View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { cn, useTone } from "../../theme";

/** Bloque que pulsa mientras llegan los datos. Tamaño por `className`. */
export function Skeleton({ className }: { className?: string }) {
  const t = useTone();
  const opacity = useSharedValue(1);
  useEffect(() => {
    opacity.value = withRepeat(withTiming(0.4, { duration: 700 }), -1, true);
  }, [opacity]);
  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return (
    <Animated.View
      style={style}
      className={cn("h-3 rounded-md", t.skeleton, className)}
    />
  );
}

/** Forma de un ItemCard: título, subtítulo y detalle. */
export function SkeletonCard() {
  const t = useTone();
  return (
    <View className={cn("gap-2.5 rounded-2xl p-4 py-6", t.card)}>
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="w-1/2" />
      <Skeleton className="w-1/3" />
    </View>
  );
}

/** Filas de una lista corta que aún no llega. */
export function SkeletonRows({ count = 3 }: { count?: number }) {
  return (
    <View className="gap-2.5">
      {Array.from({ length: count }, (_, i) => (
        <Skeleton key={i} className="h-14 rounded-lg" />
      ))}
    </View>
  );
}

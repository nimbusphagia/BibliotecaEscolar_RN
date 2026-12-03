import type { MonthCount } from "@/features/dashboard/internal/types";
import { Panel, Text } from "@/features/shared/components";
import { cn, useTone } from "@/features/shared/theme";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { View } from "react-native";

// Desde aquí no cabe el número encima de la barra: va dentro, con el color de texto del acento.
const LABEL_INSIDE = 0.8;

export default function MonthlyLoans({ months }: { months: MonthCount[] }) {
  const total = months.reduce((sum, m) => sum + m.count, 0);

  return (
    <Panel
      tone="light"
      title="Préstamos por mes"
      className="py-3 pb-4"
      lead={<Text variant="caption">{total} ejemplares</Text>}
    >
      <Bars months={months} />
    </Panel>
  );
}

// Va dentro del Panel dark para tomar sus colores.
function Bars({ months }: { months: MonthCount[] }) {
  const t = useTone();
  const max = Math.max(1, ...months.map((m) => m.count));

  return (
    <View className="flex-row gap-4 px-2 rounded-xl">
      {months.map((m) => {
        const ratio = m.count / max;
        const inside = ratio >= LABEL_INSIDE;
        return (
          <View key={m.month.getTime()} className="flex-1 items-center gap-1">
            <View
              className={cn(
                "h-32 w-full justify-end overflow-hidden rounded-md",
                t.inset,
              )}
            >
              <View
                className={cn("w-full rounded-md", t.accent.box)}
                style={{ height: `${ratio * 100}%`, minHeight: 4 }}
              />
              {m.count > 0 && (
                <Text
                  variant="itemSm"
                  className={cn(
                    "absolute inset-x-0 text-center",
                    inside ? "bottom-3" : "mb-1",
                    inside && t.accent.label,
                  )}
                  style={inside ? undefined : { bottom: `${ratio * 100}%` }}
                >
                  {m.count}
                </Text>
              )}
            </View>
            <Text variant="itemSm" className="capitalize">
              {format(m.month, "MMM", { locale: es })}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

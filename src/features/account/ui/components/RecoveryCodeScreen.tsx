import { Button, FormScreen, Icon, Text } from "@/features/shared/components";
import { cn, tones } from "@/features/shared/theme";
import { setStringAsync } from "expo-clipboard";
import { Check, Copy } from "lucide-react-native";
import { useState } from "react";
import { Pressable } from "react-native";

const background = require("@/assets/images/auth-background.jpg");

type Props = { code: string; onDone: () => void };

export default function RecoveryCodeScreen({ code, onDone }: Props) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    await setStringAsync(code);
    setCopied(true);
  };

  return (
    <FormScreen
      title="Código de recuperación"
      subtitle="Anótalo y guárdalo en un lugar seguro. Sirve para recuperar la cuenta de Administrador si se olvida la contraseña, y no se volverá a mostrar."
      subtitleClassName="text-[16px]"
      background={background}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Copiar código"
        onPress={copy}
        className={cn(
          "flex-row items-center justify-center gap-4 rounded-lg px-6 py-3",
          tones.light.inset,
        )}
      >
        <Text variant="display" className="font-sans-medium tracking-widest">
          {code}
        </Text>
        <Icon icon={copied ? Check : Copy} size="xl" tone="faint" />
      </Pressable>
      <Button
        title="Ya lo anoté"
        icon={Check}
        weight="md"
        iconSize="lg"
        accent="lg"
        size="lg"
        className="mt-4"
        onPress={onDone}
      />
    </FormScreen>
  );
}

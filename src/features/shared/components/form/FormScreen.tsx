import type { ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Surface } from "../base/Surface";
import { Text } from "../base/Text";
import { cn, ToneContext } from "../../theme";

type FormScreenProps = {
  title?: string;
  subtitle?: string;
  subtitleClassName?: string;
  /** Arriba del título. */
  header?: ReactNode;
  /** Mantener presionado el título. */
  onTitleLongPress?: () => void;
  children: ReactNode;
};

export function FormScreen({
  title,
  subtitle,
  subtitleClassName,
  header,
  onTitleLongPress,
  children,
}: FormScreenProps) {
  return (
    <ToneContext.Provider value="dark">
      <SafeAreaView className="flex-1 bg-brandSky">
        <KeyboardAvoidingView behavior="padding" className="flex-1">
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerClassName="flex-grow items-center justify-center p-6"
          >
            <Surface
              tone="light"
              className="w-full max-w-lg gap-6 rounded-2xl px-8 pb-8 pt-6"
            >
              <Pressable
                className="gap-1"
                disabled={!onTitleLongPress}
                onLongPress={onTitleLongPress}
              >
                <View className="gap-5">
                  {header}
                  {title ? (
                    <Text
                      variant="display"
                      className="font-sans-medium text-[22px]"
                    >
                      {title}
                    </Text>
                  ) : null}
                </View>
                {subtitle ? (
                  <Text
                    variant="caption"
                    className={cn(
                      "font-sans-medium text-[18px]",
                      subtitleClassName,
                    )}
                  >
                    {subtitle}
                  </Text>
                ) : null}
              </Pressable>
              <View className="gap-6">{children}</View>
            </Surface>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ToneContext.Provider>
  );
}

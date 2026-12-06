import type { ReactNode } from "react";
import { Image, type ImageSource } from "expo-image";
import {
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { Surface } from "../base/Surface";
import { Text } from "../base/Text";
import { cn, colors, ToneContext, tones } from "../../theme";

type FormScreenProps = {
  title: string;
  subtitle?: string;
  subtitleClassName?: string;
  background?: ImageSource;
  /** Mantener presionado el título. */
  onTitleLongPress?: () => void;
  /** Al pie de la pantalla, fuera de la tarjeta. */
  footer?: ReactNode;
  children: ReactNode;
};

export function FormScreen({
  title,
  subtitle,
  subtitleClassName,
  background,
  onTitleLongPress,
  footer,
  children,
}: FormScreenProps) {
  return (
    <ToneContext.Provider value="dark">
      <SafeAreaView className={cn("flex-1", tones.dark.surface)}>
        {background ? (
          <>
            <Image
              source={background}
              contentFit="cover"
              style={StyleSheet.absoluteFill}
            />
            <View className="absolute inset-0 bg-dark1/15" />
          </>
        ) : null}
        <KeyboardAvoidingView behavior="padding" className="flex-1">
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerClassName="flex-grow items-center justify-center p-6"
          >
            <Surface
              tone="light"
              className="w-full max-w-lg gap-6 rounded-2xl px-8 py-6"
            >
              <Pressable
                className="gap-1"
                disabled={!onTitleLongPress}
                onLongPress={onTitleLongPress}
              >
                <Text
                  variant="display"
                  className="font-sans-medium text-[22px]"
                >
                  {title}
                </Text>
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
        {footer ? (
          <View className="items-center pb-4 pt-12">
            <Svg style={StyleSheet.absoluteFill}>
              <Defs>
                <LinearGradient id="footerFade" x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0" stopColor={colors.light1} stopOpacity={0} />
                  <Stop
                    offset="1"
                    stopColor={colors.light1}
                    stopOpacity={0.9}
                  />
                </LinearGradient>
              </Defs>
              <Rect width="100%" height="100%" fill="url(#footerFade)" />
            </Svg>
            {footer}
          </View>
        ) : null}
      </SafeAreaView>
    </ToneContext.Provider>
  );
}

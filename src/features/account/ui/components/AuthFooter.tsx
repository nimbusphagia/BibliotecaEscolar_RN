import { Text } from "@/features/shared/components";
import { View } from "react-native";

export default function AuthFooter() {
  return (
    <View className="items-center">
      <Text variant="section" className="font-sans-semibold text-dark1">
        Sistema de Gestión Bibliotecaria
      </Text>
      <Text variant="itemSm" className="font-sans-semibold text-dark1">
        © Rotary Chimbote Centenario
      </Text>
    </View>
  );
}

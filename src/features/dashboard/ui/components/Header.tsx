import { Button, PageHeader } from "@/features/shared/components";
import { Link } from "expo-router";
import { ArrowDown, ArrowUp } from "lucide-react-native";
import { View } from "react-native";

export default function DashboardHeader() {
  return (
    <PageHeader
      title="Mi Biblioteca Escolar"
      subtitle="Rotary Club Chimbote Centenario"
      lead={
        <View className="flex-row gap-2 items-center">
          <Link href="/loans/new" asChild>
            <Button title="Prestar" icon={ArrowUp} size="sm" weight="md" />
          </Link>
          <Link href="/loans" asChild>
            <Button title="Devolver" icon={ArrowDown} size="sm" weight="md" />
          </Link>
        </View>
      }
    ></PageHeader>
  );
}

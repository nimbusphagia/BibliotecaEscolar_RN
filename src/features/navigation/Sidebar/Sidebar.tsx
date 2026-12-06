import { NAVBAR } from "@/features/navigation/navigation";
import { Image } from "expo-image";
import { Href, usePathname } from "expo-router";
import { View } from "react-native";
import { SIDEBAR_WIDTH } from "./constants";
import { SidebarItem } from "./SidebarItem";
import { Surface } from "@/features/shared/components";

const logo = require("@/assets/images/SGB-icon.png");

export function Sidebar() {
  const pathname = usePathname();

  const isActive = (href: Href): boolean => {
    const base = String(href);
    return pathname === base || pathname.startsWith(base + "/");
  };
  return (
    <View
      className="flex-col items-center justify-between pl-4 pr-2 pt-4 pb-10"
      style={{ width: SIDEBAR_WIDTH }}
    >
      <View className="items-center gap-4">
        <Surface tone="dark" className="rounded-[29px] bg-brandSoft p-[13px]">
          <Image
            source={logo}
            style={{ width: 32, height: 32 }}
            contentFit="contain"
          />
        </Surface>
        <Surface tone="dark" className="gap-6 px-3 py-3">
          {NAVBAR.main.map((item) => {
            const active = isActive(item.href);
            return <SidebarItem key={item.key} item={item} active={active} />;
          })}
        </Surface>
      </View>
      <Surface tone="dark" className="px-3 py-3">
        {NAVBAR.footer.map((item) => {
          return (
            <SidebarItem
              key={item.key}
              item={item}
              active={isActive(item.href)}
            />
          );
        })}
      </Surface>
    </View>
  );
}

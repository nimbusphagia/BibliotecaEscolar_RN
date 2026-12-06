import { useSession } from "@/features/account/internal/session";
import {
  Button,
  DetailColumns,
  PageHeader,
  Text,
} from "@/features/shared/components";
import { formatDateES } from "@/features/shared/format/dates";
import { ScreenBody } from "@/features/shared/layout/Screen";
import CatalogPanel from "@/features/exchange/ui/CatalogPanel";
import { canManageStock } from "@/features/inventory/internal/movement/utils/auth";
import { KeyRound, LogOut } from "lucide-react-native";
import { useState } from "react";
import ChangePasswordDialog from "./components/ChangePasswordDialog";
import LowerAccountsPanel from "./components/LowerAccountsPanel";

export default function Account() {
  const session = useSession();
  const [changing, setChanging] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  if (session.status !== "signed-in") return null;

  const { account, signOut } = session;

  return (
    <>
      <PageHeader
        title="Cuenta"
        subtitle="Tu sesión y datos de acceso"
        lead={
          <Button
            title="Cerrar sesión"
            icon={LogOut}
            variant="soft"
            size="sm"
            weight="md"
            onPress={signOut}
          />
        }
      />
      <ScreenBody>
        <DetailColumns
          columns={[
            {
              title: "Datos",
              rows: [
                { label: "Cuenta", content: account.name },
                {
                  label: "Miembro desde",
                  content: formatDateES(account.createdAt),
                },
              ],
            },
            {
              title: "Seguridad",
              lead: (
                <Button
                  title="Cambiar"
                  icon={KeyRound}
                  size="sm"
                  onPress={() => {
                    setNotice(null);
                    setChanging(true);
                  }}
                />
              ),
              rows: [{ label: "Contraseña", content: "••••••••" }],
            },
          ]}
        />
        {notice && <Text variant="caption">{notice}</Text>}
        <LowerAccountsPanel actorId={account.id} />
        {canManageStock(account.role) && <CatalogPanel actorId={account.id} />}
      </ScreenBody>
      {changing && (
        <ChangePasswordDialog
          onClose={() => setChanging(false)}
          onChanged={() => {
            setChanging(false);
            setNotice("Contraseña actualizada");
          }}
        />
      )}
    </>
  );
}

import { ACCOUNT_ROLES } from "@/db/schema";
import { useSession } from "@/features/account/internal/session";
import { ACCOUNT_NAMES } from "@/features/account/internal/setup";
import type { AccountRole } from "@/features/account/internal/types";
import {
  FormScreen,
  TextField,
  Button,
  FieldError,
  InlineFilter,
  Text,
} from "@/features/shared/components";

import { Image } from "expo-image";
import { router } from "expo-router";
import { KeyRound } from "lucide-react-native";
import { useState } from "react";
import { View } from "react-native";
import { useFormSubmit } from "@/features/shared/hooks/useFormSubmit";

const logo = require("@/assets/images/SGB-icon.png");

const ROLES = ACCOUNT_ROLES.map((value) => ({
  value,
  label: ACCOUNT_NAMES[value],
}));

export default function LoginScreen() {
  const { signIn } = useSession();
  const [role, setRole] = useState<AccountRole>("librarian");
  const [password, setPassword] = useState("");
  const [showAdmin, setShowAdmin] = useState(false);

  const { errors, submitting, run } = useFormSubmit();
  const submit = () =>
    run(
      () => signIn(role, password),
      () => setPassword(""),
    );

  return (
    <FormScreen
      header={
        <View className="flex-row items-center gap-3">
          <View className="rounded-[28px] bg-brandSoft p-3">
            <Image
              source={logo}
              style={{ width: 32, height: 32 }}
              contentFit="contain"
            />
          </View>
          <View>
            <Text
              variant="title"
              className="font-sans-semibold text-brandStrong"
            >
              Mi Biblioteca Escolar
            </Text>
            <Text variant="caption">Rotary Club Chimbote Centenario</Text>
          </View>
        </View>
      }
      onTitleLongPress={() => {
        setShowAdmin(true);
        setRole("admin");
      }}
    >
      <View className="gap-3">
        <Text variant="item">Cuenta</Text>
        <InlineFilter
          options={showAdmin ? ROLES : ROLES.filter((r) => r.value !== "admin")}
          value={role}
          onChange={setRole}
        />
      </View>
      <TextField
        label="Contraseña"
        placeholder="Ingresa tu contraseña"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
        error={errors.fields.password}
        returnKeyType="done"
        onSubmitEditing={submit}
      />
      <FieldError>{errors.form}</FieldError>
      <View className="gap-4">
        <Button
          title="Iniciar sesión"
          icon={KeyRound}
          weight="md"
          iconSize="lg"
          accent="lg"
          size="lg"
          onPress={submit}
          loading={submitting}
        />
        {role === "admin" ? (
          <Button
            title="¿Olvidaste la contraseña?"
            variant="ghost"
            size="sm"
            className="self-center"
            onPress={() => router.push("/recover")}
          />
        ) : (
          <Text variant="caption" className="text-center">
            ¿Olvidaste tu contraseña? Pide al{" "}
            {role === "librarian" ? "administrador" : "bibliotecario"} que la
            restablezca
          </Text>
        )}
      </View>
    </FormScreen>
  );
}

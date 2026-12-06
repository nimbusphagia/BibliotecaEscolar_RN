import AuthFooter from "@/features/account/ui/components/AuthFooter";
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

import { router } from "expo-router";
import { KeyRound } from "lucide-react-native";
import { useState } from "react";
import { View } from "react-native";
import { useFormSubmit } from "@/features/shared/hooks/useFormSubmit";

const background = require("@/assets/images/auth-background.jpg");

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
      title="Inicia sesión"
      background={background}
      footer={<AuthFooter />}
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
            ¿Olvidaste tu contraseña? Pide a alguien con más permisos que la restablezca
          </Text>
        )}
      </View>
    </FormScreen>
  );
}

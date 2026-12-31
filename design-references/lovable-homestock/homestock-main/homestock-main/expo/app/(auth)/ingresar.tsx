import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";

import { AuthPage } from "@/components/homestock/AuthPage";
import { Button } from "@/components/homestock/Button";
import { PasswordField, TextField } from "@/components/homestock/Field";
import { SampleNotice } from "@/components/homestock/states";
import { checkEmail } from "@/features/homestock/domain/validation";
import { useAction } from "@/features/homestock/state/useAction";

export default function SignIn() {
  const { act, busy } = useAction();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailTouched, setEmailTouched] = useState(false);
  const [tried, setTried] = useState(false);
  const emailError = checkEmail(email);
  const passwordError = password ? null : "Escribe tu contraseña.";
  const submit = () => {
    setTried(true);
    if (emailError || passwordError) return;
    act((repo) => repo.signIn({ email, password }));
  };
  return (
    <AuthPage title="Iniciar sesión" intro="Qué gusto verte de nuevo.">
      <TextField
        label="Correo"
        placeholder="nombre@correo.com"
        value={email}
        onChangeText={setEmail}
        onBlur={() => setEmailTouched(email !== "")}
        error={emailTouched || tried ? emailError : null}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="username"
      />
      <View className="gap-inline">
        <PasswordField
          label="Contraseña"
          placeholder="Tu contraseña"
          value={password}
          onChangeText={setPassword}
          error={tried ? passwordError : null}
          autoComplete="current-password"
          textContentType="password"
          returnKeyType="go"
          onSubmitEditing={submit}
        />
        <Button variant="quiet" className="self-start px-stack" onPress={() => router.push("/recuperar")}>
          Olvidé mi contraseña
        </Button>
      </View>
      <Button busy={busy} onPress={submit}>
        Iniciar sesión
      </Button>
      <SampleNotice>No verificamos tu cuenta ni tu contraseña. Con cualquier correo entras al hogar de ejemplo.</SampleNotice>
      <Button variant="quiet" onPress={() => router.replace("/registro")}>
        No tengo cuenta
      </Button>
    </AuthPage>
  );
}

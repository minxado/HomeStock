import { router } from "expo-router";
import { useState } from "react";

import { AuthPage } from "@/components/homestock/AuthPage";
import { Button } from "@/components/homestock/Button";
import { PasswordField, TextField } from "@/components/homestock/Field";
import { SampleNotice } from "@/components/homestock/states";
import { checkEmail, checkName, checkNewPassword } from "@/features/homestock/domain/validation";
import { useAction } from "@/features/homestock/state/useAction";

export default function SignUp() {
  const { act, busy } = useAction();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [seen, setSeen] = useState({ name: false, email: false, password: false });
  const set = (key: keyof typeof form) => (text: string) => setForm((now) => ({ ...now, [key]: text }));
  const leave = (key: keyof typeof form) => () => form[key] && setSeen((now) => ({ ...now, [key]: true }));
  const errors = {
    name: checkName(form.name, { empty: "Escribe tu nombre." }),
    email: checkEmail(form.email),
    password: checkNewPassword(form.password),
  };
  const submit = () => {
    setSeen({ name: true, email: true, password: true });
    if (errors.name || errors.email || errors.password) return;
    act((repo) => repo.signUp(form));
  };
  return (
    <AuthPage title="Crear cuenta" intro="La cuenta es tuya. Después decides si creas un hogar, te unes a uno o sigues sin hogar.">
      <TextField
        label="Nombre"
        placeholder="¿Cómo te llaman en casa?"
        value={form.name}
        onChangeText={set("name")}
        onBlur={leave("name")}
        error={seen.name ? errors.name : null}
        autoComplete="name"
        textContentType="name"
      />
      <TextField
        label="Correo"
        placeholder="nombre@correo.com"
        value={form.email}
        onChangeText={set("email")}
        onBlur={leave("email")}
        error={seen.email ? errors.email : null}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="username"
      />
      <PasswordField
        label="Contraseña"
        placeholder="Crea una contraseña"
        hint="8 caracteres o más."
        value={form.password}
        onChangeText={set("password")}
        onBlur={leave("password")}
        error={seen.password ? errors.password : null}
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="go"
        onSubmitEditing={submit}
      />
      <Button busy={busy} onPress={submit}>
        Crear cuenta
      </Button>
      <SampleNotice>
        No se crea una cuenta real. Tu nombre y tu correo se guardan solo en este dispositivo; la contraseña no se guarda.
      </SampleNotice>
      <Button variant="quiet" onPress={() => router.replace("/ingresar")}>
        Ya tengo una cuenta
      </Button>
    </AuthPage>
  );
}

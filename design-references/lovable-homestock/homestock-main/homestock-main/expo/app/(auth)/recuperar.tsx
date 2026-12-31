import { useState } from "react";

import { AuthPage } from "@/components/homestock/AuthPage";
import { Button } from "@/components/homestock/Button";
import { TextField } from "@/components/homestock/Field";
import { goBack } from "@/components/homestock/layout";
import { Notice } from "@/components/homestock/states";
import { repository } from "@/features/homestock/data";
import { checkEmail } from "@/features/homestock/domain/validation";

export default function PasswordRecovery() {
  const [email, setEmail] = useState("");
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<"sent" | "not-connected" | "failed" | null>(null);
  const error = checkEmail(email);
  const submit = async () => {
    setTouched(true);
    if (error || busy) return;
    setBusy(true);
    try {
      setResult((await repository.requestPasswordReset(email)).sent ? "sent" : "not-connected");
    } catch {
      setResult("failed");
    } finally {
      setBusy(false);
    }
  };
  return (
    <AuthPage title="Recuperar contraseña" back="/ingresar" intro="Escribe el correo de tu cuenta y te enviaremos un enlace para crear una contraseña nueva.">
      <TextField
        label="Correo"
        placeholder="nombre@correo.com"
        value={email}
        onChangeText={(text) => {
          setEmail(text);
          setResult(null);
        }}
        onBlur={() => setTouched(email !== "")}
        error={touched ? error : null}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        returnKeyType="send"
        onSubmitEditing={submit}
      />
      {result === "sent" ? (
        <Notice title="Revisa tu correo">Si hay una cuenta con ese correo, el enlace llegará en unos minutos.</Notice>
      ) : null}
      {result === "not-connected" ? (
        <Notice title="No se envió ningún correo">
          Esta es una versión de muestra y el envío todavía no está conectado. Aquí aparecerá la confirmación cuando lo esté.
        </Notice>
      ) : null}
      {result === "failed" ? (
        <Notice tone="error" title="No pudimos enviar el enlace">
          Revisa tu conexión e intenta de nuevo.
        </Notice>
      ) : null}
      <Button busy={busy} onPress={submit}>
        Enviar enlace
      </Button>
      <Button variant="quiet" onPress={() => goBack("/ingresar")}>
        Volver a iniciar sesión
      </Button>
    </AuthPage>
  );
}

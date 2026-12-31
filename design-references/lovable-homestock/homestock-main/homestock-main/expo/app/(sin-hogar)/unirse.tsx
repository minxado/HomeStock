import { Redirect } from "expo-router";
import { useState } from "react";

import { Button } from "@/components/homestock/Button";
import { TextField } from "@/components/homestock/Field";
import { HouseholdReady } from "@/components/homestock/HouseholdReady";
import { Page } from "@/components/homestock/layout";
import { SampleNotice } from "@/components/homestock/states";
import { AppError } from "@/features/homestock/data/repository";
import { checkCode, cleanCode } from "@/features/homestock/domain/validation";
import { useHomeStock } from "@/features/homestock/state/HomeStockProvider";

export default function JoinHousehold() {
  const { household, run } = useHomeStock();
  const [alreadyHad] = useState(Boolean(household));
  const [code, setCode] = useState("");
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [refused, setRefused] = useState<string | null>(null);
  if (alreadyHad) return <Redirect href="/inicio" />;
  if (household) return <HouseholdReady joined />;

  const problem = checkCode(code);
  // A wrong letter or an extra one shows at once; missing ones only after trying.
  const visible = refused ?? (tried || (code !== "" && !problem?.startsWith("Faltan")) ? problem : null);
  const submit = async () => {
    setTried(true);
    if (problem || busy) return;
    setBusy(true);
    try {
      await run((repo) => repo.joinHousehold(code));
    } catch (error) {
      setRefused(
        error instanceof AppError && error.code === "invalid-code"
          ? "No encontramos un hogar con este código. Revísalo con quien te invitó."
          : "No pudimos revisar el código. Intenta de nuevo.",
      );
    } finally {
      setBusy(false);
    }
  };
  return (
    <Page
      title="Unirme a un hogar"
      back="/empezar"
      maxWidth={480}
      footer={
        <Button busy={busy} onPress={submit}>
          Unirme
        </Button>
      }
    >
      <TextField
        label="Código de invitación"
        placeholder="ABCD1234"
        hint="Pídeselo a alguien del hogar. Está en los ajustes del hogar."
        value={code}
        onChangeText={(text) => {
          setCode(text.toUpperCase());
          setRefused(null);
          setTried(false);
        }}
        error={visible}
        autoCapitalize="characters"
        autoCorrect={false}
        autoComplete="off"
        className="font-heading text-[22px] tracking-[3px]"
        boxClassName="min-h-[64px]"
        returnKeyType="go"
        onSubmitEditing={submit}
        onBlur={() => cleanCode(code) && setTried(true)}
      />
      <SampleNotice>Usa RIVERA24 para unirte al hogar de ejemplo. Cualquier otro código muestra el aviso de código inválido.</SampleNotice>
    </Page>
  );
}

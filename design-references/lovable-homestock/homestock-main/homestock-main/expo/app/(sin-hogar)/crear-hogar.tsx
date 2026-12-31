import { Redirect } from "expo-router";
import { useState } from "react";

import { Button } from "@/components/homestock/Button";
import { TextField } from "@/components/homestock/Field";
import { HouseholdReady } from "@/components/homestock/HouseholdReady";
import { Page } from "@/components/homestock/layout";
import { checkName } from "@/features/homestock/domain/validation";
import { useHomeStock } from "@/features/homestock/state/HomeStockProvider";
import { useAction } from "@/features/homestock/state/useAction";

export default function CreateHousehold() {
  const { household } = useHomeStock();
  const [alreadyHad] = useState(Boolean(household));
  const { act, busy } = useAction();
  const [name, setName] = useState("");
  const [touched, setTouched] = useState(false);
  const error = checkName(name, { empty: "Escribe un nombre para tu hogar.", max: 40 });
  if (alreadyHad) return <Redirect href="/inicio" />;
  if (household) return <HouseholdReady joined={false} />;
  const submit = () => {
    setTouched(true);
    if (!error) act((repo) => repo.createHousehold(name));
  };
  return (
    <Page
      title="Crear un hogar"
      back="/empezar"
      maxWidth={480}
      footer={
        <Button busy={busy} onPress={submit}>
          Crear hogar
        </Button>
      }
    >
      <TextField
        label="Nombre del hogar"
        placeholder="Ej. Familia Rivera"
        hint="Así lo verán las personas que invites."
        value={name}
        onChangeText={(text) => {
          setName(text);
          setTouched(true);
        }}
        error={touched ? error : null}
        returnKeyType="done"
        onSubmitEditing={submit}
      />
    </Page>
  );
}

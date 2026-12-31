import { type Href, router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";

import { SegmentedControl } from "@/components/native/SegmentedControl";
import { type Appearance, setAppearance, useAppearance } from "@/features/homestock/state/appearance";
import { useHomeStock } from "@/features/homestock/state/HomeStockProvider";
import { useAction } from "@/features/homestock/state/useAction";

import { Page } from "./layout";
import { NameSheet } from "./NameSheet";
import { Row, RowGroup } from "./Row";
import { ConfirmDialog } from "./Sheet";
import { SampleNotice } from "./states";
import { T } from "./Text";

const looks: { label: string; value: Appearance }[] = [
  { label: "Claro", value: "light" },
  { label: "Oscuro", value: "dark" },
  { label: "Automático", value: "system" },
];

export function AccountScreen({ back }: { back: Href }) {
  const { user, household, isSample } = useHomeStock();
  const { act, toast } = useAction();
  const appearance = useAppearance();
  const [renaming, setRenaming] = useState(false);
  const [leaving, setLeaving] = useState(false);
  if (!user) return null;
  return (
    <Page title="Tu cuenta" back={back}>
      <RowGroup title="Tus datos">
        <Row icon="person" title={user.name} detail="Cambiar nombre" onPress={() => setRenaming(true)} />
        <Row icon="mail" title={user.email} detail="Correo de la cuenta" />
      </RowGroup>
      <RowGroup title="Tu hogar">
        {household ? (
          <Row icon="home" title={household.name} detail="Miembros y código de invitación" onPress={() => router.push("/hogar")} />
        ) : (
          <>
            <Row icon="home" title="Crear un hogar" onPress={() => router.push("/crear-hogar")} />
            <View className="ml-inset h-hairline bg-border" />
            <Row icon="key" title="Unirme con un código" onPress={() => router.push("/unirse")} />
          </>
        )}
      </RowGroup>
      <View className="gap-item">
        <T variant="heading">Apariencia</T>
        <SegmentedControl options={looks} value={appearance} onChange={setAppearance} />
        {appearance === "system" ? <T variant="small">Cambia junto con tu dispositivo.</T> : null}
      </View>
      <RowGroup>
        <Row icon="logout" danger title="Cerrar sesión" onPress={() => setLeaving(true)} />
      </RowGroup>
      <SampleNotice>Todo lo que ves es de ejemplo y se guarda solo en este dispositivo.</SampleNotice>

      <NameSheet
        open={renaming}
        onClose={() => setRenaming(false)}
        title="Cambiar nombre"
        label="Nombre"
        placeholder="¿Cómo te llaman en casa?"
        action="Guardar"
        emptyMessage="Escribe tu nombre."
        initial={user.name}
        onSave={async (name) => {
          const saved = await act((repo) => repo.updateUserName(name));
          if (saved) toast.show({ message: "Nombre actualizado" });
          return Boolean(saved);
        }}
      />
      <ConfirmDialog
        open={leaving}
        onClose={() => setLeaving(false)}
        title="¿Cerrar sesión?"
        message={
          isSample
            ? "En esta versión de muestra se borrarán los cambios que hiciste en este dispositivo."
            : "Podrás volver a entrar con tu correo y tu contraseña."
        }
        confirmLabel="Cerrar sesión"
        danger
        onConfirm={() => act((repo) => repo.signOut())}
      />
    </Page>
  );
}

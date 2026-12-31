import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";

import { InvitationCode } from "@/components/homestock/InvitationCode";
import { Page } from "@/components/homestock/layout";
import { NameSheet } from "@/components/homestock/NameSheet";
import { Avatar, Row, RowGroup } from "@/components/homestock/Row";
import { T } from "@/components/homestock/Text";
import { useHomeStock } from "@/features/homestock/state/HomeStockProvider";
import { useAction } from "@/features/homestock/state/useAction";

export default function HouseholdSettings() {
  const { household, user } = useHomeStock();
  const { act, toast } = useAction();
  const [renaming, setRenaming] = useState(false);
  if (!household) return null;
  return (
    <Page title="Ajustes del hogar" back="/inicio">
      <RowGroup>
        <Row icon="home" title={household.name} detail="Cambiar nombre del hogar" onPress={() => setRenaming(true)} />
        <Row icon="tag" title="Categorías del catálogo" onPress={() => router.push("/categorias")} />
      </RowGroup>
      <View className="gap-item">
        <View>
          <T variant="heading">Invita a tu familia</T>
          <T variant="small">Quien tenga este código puede unirse a tu hogar.</T>
        </View>
        <InvitationCode />
      </View>
      <RowGroup title="Quiénes viven aquí">
        {household.members.map((member) => (
          <Row key={member.id} leading={<Avatar name={member.name} />} title={member.name} detail={member.id === user?.id ? "Tú" : undefined} />
        ))}
      </RowGroup>
      <NameSheet
        open={renaming}
        onClose={() => setRenaming(false)}
        title="Nombre del hogar"
        label="Nombre"
        placeholder="Ej. Familia Rivera"
        action="Guardar"
        emptyMessage="Escribe un nombre para tu hogar."
        initial={household.name}
        onSave={async (name) => {
          const saved = await act((repo) => repo.renameHousehold(name));
          if (saved) toast.show({ message: "Nombre actualizado" });
          return Boolean(saved);
        }}
      />
    </Page>
  );
}

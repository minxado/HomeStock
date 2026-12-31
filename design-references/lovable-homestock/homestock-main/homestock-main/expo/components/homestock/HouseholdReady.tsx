import { Image } from "expo-image";
import { router } from "expo-router";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useHomeStock } from "@/features/homestock/state/HomeStockProvider";

import { Button } from "./Button";
import { InvitationCode } from "./InvitationCode";
import { T } from "./Text";
import { art } from "./visuals";

/** The end of creating or joining a household. */
export function HouseholdReady({ joined }: { joined: boolean }) {
  const insets = useSafeAreaInsets();
  const { household } = useHomeStock();
  const others = household?.members.length ? household.members.slice(0, -1).map((member) => member.name.split(" ")[0]) : [];
  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{
        flexGrow: 1,
        width: "100%",
        maxWidth: 480,
        alignSelf: "center",
        justifyContent: "center",
        gap: 32,
        paddingHorizontal: 20,
        paddingTop: insets.top + 32,
        paddingBottom: insets.bottom + 20,
      }}
    >
      <Image source={art.fullBasket} style={{ width: 220, height: 220, alignSelf: "center" }} contentFit="contain" alt="" />
      <View className="gap-stack">
        <T variant="display">{joined ? `Ya estás en ${household?.name}` : `${household?.name} está listo`}</T>
        <T className="text-[18px] leading-[26px] text-muted-foreground">
          {joined
            ? `Desde ahora compartes el catálogo y las listas con ${others.join(", ").replace(/, ([^,]*)$/, " y $1")}.`
            : "Comparte este código con tu familia para que se una."}
        </T>
      </View>
      {joined ? null : <InvitationCode />}
      <Button onPress={() => router.replace("/inicio")}>Ir a Inicio</Button>
    </ScrollView>
  );
}

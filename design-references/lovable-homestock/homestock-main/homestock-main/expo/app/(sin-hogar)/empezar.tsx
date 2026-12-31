import { Image } from "expo-image";
import { Redirect, router } from "expo-router";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button, IconButton } from "@/components/homestock/Button";
import { T } from "@/components/homestock/Text";
import { art } from "@/components/homestock/visuals";
import { useHomeStock } from "@/features/homestock/state/HomeStockProvider";

export default function NoHousehold() {
  const insets = useSafeAreaInsets();
  const { user, household } = useHomeStock();
  if (household) return <Redirect href="/inicio" />;
  return (
    <View className="flex-1 bg-background">
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          width: "100%",
          maxWidth: 480,
          alignSelf: "center",
          paddingHorizontal: 20,
          paddingTop: insets.top + 12,
          paddingBottom: insets.bottom + 20,
        }}
      >
        <IconButton icon="person" label="Tu cuenta" filled className="self-end" onPress={() => router.push("/mi-cuenta")} />
        <View className="flex-1 justify-center gap-group py-margin">
          <Image source={art.key} style={{ width: 200, height: 200, alignSelf: "center" }} contentFit="contain" alt="" />
          <View className="gap-stack">
            <T variant="display">{`Hola, ${user?.name.split(" ")[0]}`}</T>
            <T className="text-[18px] leading-[26px] text-muted-foreground">
              En HomeStock, un hogar es el espacio donde tu familia comparte el catálogo y las listas.
            </T>
          </View>
          <View className="gap-item">
            <Button icon="home" onPress={() => router.push("/crear-hogar")}>
              Crear un hogar
            </Button>
            <Button icon="key" variant="secondary" onPress={() => router.push("/unirse")}>
              Unirme con un código
            </Button>
            <T variant="small" className="mt-inline text-center">
              No hay prisa: tu cuenta funciona sin hogar y puedes hacerlo cuando quieras.
            </T>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

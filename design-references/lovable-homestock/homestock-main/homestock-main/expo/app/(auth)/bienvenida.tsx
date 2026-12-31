import { Image } from "expo-image";
import { router, useIsFocused } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/homestock/Button";
import { Enamel } from "@/components/homestock/Enamel";
import { useAppLayout } from "@/components/homestock/layout";
import { T } from "@/components/homestock/Text";
import { art } from "@/components/homestock/visuals";
import { sampleUser } from "@/features/homestock/data/sample/seed";
import { useHomeStock } from "@/features/homestock/state/HomeStockProvider";
import { useAction } from "@/features/homestock/state/useAction";

export default function Welcome() {
  const insets = useSafeAreaInsets();
  const focused = useIsFocused();
  const { wide, height } = useAppLayout();
  const { isSample } = useHomeStock();
  const { act, busy } = useAction();
  const picture = wide ? 460 : Math.min(330, height * 0.38);
  return (
    <Enamel rim={false} className="flex-1">
      {focused ? <StatusBar style="light" /> : null}
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          width: "100%",
          maxWidth: wide ? 1080 : 480,
          alignSelf: "center",
          justifyContent: wide ? "center" : "space-between",
          flexDirection: wide ? "row-reverse" : "column",
          alignItems: "center",
          gap: wide ? 64 : 20,
          paddingHorizontal: wide ? 48 : 20,
          paddingTop: insets.top + 24,
          paddingBottom: insets.bottom + 16,
        }}
      >
        <Image source={art.welcome} style={{ width: picture, height: picture }} contentFit="contain" alt="" />
        <View className="w-full gap-group" style={wide ? { flex: 1 } : undefined}>
          <View className="gap-stack">
            <T variant="display" className="text-[46px] leading-[52px] tracking-[-1px] text-enamel-foreground">
              HomeStock
            </T>
            <T className="text-[19px] leading-[27px] text-enamel-muted">
              Lo que hay en casa y lo que falta comprar, en un solo lugar para toda la familia.
            </T>
          </View>
          <View className="gap-stack">
            <Button variant="plate" onPress={() => router.push("/registro")}>
              Crear cuenta
            </Button>
            <Button variant="enamel" onPress={() => router.push("/ingresar")}>
              Ya tengo una cuenta
            </Button>
            {isSample ? (
              <Button
                variant="enamel"
                icon="basket"
                busy={busy}
                onPress={() => act((repo) => repo.signIn({ email: sampleUser.email, password: "" }))}
              >
                Explorar con datos de ejemplo
              </Button>
            ) : null}
          </View>
        </View>
      </ScrollView>
    </Enamel>
  );
}

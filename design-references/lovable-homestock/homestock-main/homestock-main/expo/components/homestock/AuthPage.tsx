import { Image } from "expo-image";
import type { ReactNode } from "react";
import { View } from "react-native";

import { Enamel } from "./Enamel";
import { Page, useAppLayout } from "./layout";
import { T } from "./Text";
import { art } from "./visuals";

type Props = { title: string; intro: string; children: ReactNode; back?: "/bienvenida" | "/ingresar" };

/** A short form. On desktop it sits beside the enamel panel people met on the welcome screen. */
export function AuthPage({ title, intro, children, back = "/bienvenida" }: Props) {
  const { wide } = useAppLayout();
  return (
    <View className="flex-1 flex-row bg-background">
      {wide ? (
        <Enamel rim={false} className="flex-1 items-center justify-center p-pause">
          <T accessibilityRole="none" className="font-display text-[40px] leading-[48px] text-enamel-foreground">
            HomeStock
          </T>
          <Image source={art.welcome} style={{ width: "80%", maxWidth: 420, aspectRatio: 1 }} contentFit="contain" alt="" />
        </Enamel>
      ) : null}
      <View className="flex-1">
        <Page title={title} back={back} maxWidth={480}>
          <T className="-mb-stack text-muted-foreground">{intro}</T>
          <View className="gap-margin">{children}</View>
        </Page>
      </View>
    </View>
  );
}

import { Image } from "expo-image";
import type { ReactNode } from "react";
import { View } from "react-native";

import { useHomeStock } from "@/features/homestock/state/HomeStockProvider";
import { cn } from "@/lib/utils";

import { Icon } from "./Icon";
import { T } from "./Text";

type EmptyProps = { picture?: number; title: string; message: string; children?: ReactNode; className?: string };

export function EmptyState({ picture, title, message, children, className }: EmptyProps) {
  return (
    <View className={cn("w-full items-center gap-stack self-center px-margin py-group", className)} style={{ maxWidth: 420 }}>
      {picture ? <Image source={picture} style={{ width: 168, height: 168, marginBottom: 8 }} contentFit="contain" alt="" /> : null}
      <T variant="heading" className="text-center">
        {title}
      </T>
      <T className="text-center text-muted-foreground">{message}</T>
      {children ? <View className="mt-item w-full gap-stack">{children}</View> : null}
    </View>
  );
}

const Block = ({ className }: { className: string }) => <View className={cn("rounded-control bg-muted", className)} />;

/** The outline of a screen while its data loads. */
export function LoadingState() {
  return (
    <View accessibilityLabel="Cargando" className="w-full flex-1 gap-margin self-center bg-background p-margin pt-hero" style={{ maxWidth: 720 }}>
      <Block className="h-[34px] w-[60%]" />
      <Block className="h-[190px] w-full rounded-hero" />
      {[0, 1, 2].map((row) => (
        <View key={row} className="flex-row items-center gap-item">
          <Block className="h-[48px] w-[48px] rounded-full" />
          <Block className="h-[18px] flex-1" />
        </View>
      ))}
    </View>
  );
}

/** A plain note beside what it explains. `error` is for problems the person has to solve. */
export function Notice({ children, tone = "info", title }: { children: string; tone?: "info" | "error"; title?: string }) {
  const error = tone === "error";
  return (
    <View
      aria-live={error ? "assertive" : "off"}
      role={error ? "alert" : undefined}
      className={cn("flex-row gap-item rounded-control bg-secondary p-[14px]", error && "bg-destructive/10")}
    >
      <Icon name={error ? "error" : "info"} size={20} color={error ? "destructive" : "mutedForeground"} />
      <View className="flex-1 gap-[2px]">
        {title ? <T variant="label">{title}</T> : null}
        <T variant="small" className={error ? "text-foreground" : undefined}>
          {children}
        </T>
      </View>
    </View>
  );
}

/** Says what is not real yet. Disappears by itself once a real repository is connected. */
export function SampleNotice({ children }: { children: string }) {
  const { isSample } = useHomeStock();
  return isSample ? <Notice title="Versión de muestra">{children}</Notice> : null;
}

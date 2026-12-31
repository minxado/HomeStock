import * as Clipboard from "expo-clipboard";
import { View } from "react-native";

import { useToast } from "@/components/ui/Toast";
import { useHomeStock } from "@/features/homestock/state/HomeStockProvider";

import { Button } from "./Button";
import { SampleNotice } from "./states";
import { T } from "./Text";

export function InvitationCode() {
  const { household } = useHomeStock();
  const toast = useToast();
  if (!household) return null;
  const code = household.invitationCode;
  const copy = async () => {
    const copied = await Clipboard.setStringAsync(code).catch(() => false);
    toast.show({ message: copied ? "Código copiado" : "No se pudo copiar. Selecciona el código a mano" });
  };
  return (
    <View className="gap-item">
      <View className="flex-row flex-wrap items-center justify-between gap-item rounded-card bg-card p-inset" style={{ boxShadow: "0px 1px 3px rgba(12, 42, 115, 0.08)" }}>
        <T selectable variant="title" className="tracking-[2px]" accessibilityLabel={code.split("").join(" ")}>
          {code}
        </T>
        <Button variant="secondary" icon="copy" onPress={copy}>
          Copiar
        </Button>
      </View>
      <SampleNotice>Este código todavía no funciona en otros teléfonos: la muestra vive solo en este dispositivo.</SampleNotice>
    </View>
  );
}

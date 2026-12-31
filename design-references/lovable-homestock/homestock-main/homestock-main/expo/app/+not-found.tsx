import { router } from "expo-router";
import { View } from "react-native";

import { Button } from "@/components/homestock/Button";
import { EmptyState } from "@/components/homestock/states";
import { art } from "@/components/homestock/visuals";

export default function NotFoundScreen() {
  return (
    <View className="flex-1 justify-center bg-background">
      <EmptyState picture={art.emptyBasket} title="Aquí no hay nada" message="La página que buscas no existe o cambió de lugar.">
        <Button onPress={() => router.replace("/")}>Ir a Inicio</Button>
      </EmptyState>
    </View>
  );
}

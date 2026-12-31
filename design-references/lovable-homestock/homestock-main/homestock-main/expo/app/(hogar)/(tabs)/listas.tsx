import { router } from "expo-router";
import { useState } from "react";
import { FlatList, Platform, Pressable, View } from "react-native";

import { Button, FloatingAction } from "@/components/homestock/Button";
import { Icon } from "@/components/homestock/Icon";
import { useAppLayout, useTabTop } from "@/components/homestock/layout";
import { NameSheet } from "@/components/homestock/NameSheet";
import { Plate } from "@/components/homestock/Plate";
import { Progress } from "@/components/homestock/Progress";
import { EmptyState } from "@/components/homestock/states";
import { T } from "@/components/homestock/Text";
import { art } from "@/components/homestock/visuals";
import { useToastClearance } from "@/components/ui/Toast";
import { listProgress, listStatus } from "@/features/homestock/domain/lists";
import type { Product, ShoppingList } from "@/features/homestock/domain/types";
import { useActive, useHomeStock } from "@/features/homestock/state/HomeStockProvider";
import { useAction } from "@/features/homestock/state/useAction";

export default function Lists() {
  const { products } = useHomeStock();
  const { lists } = useActive();
  const { wide, contentWidth } = useAppLayout();
  const top = useTabTop();
  const { act } = useAction();
  const [naming, setNaming] = useState(false);
  const empty = lists.length === 0;
  useToastClearance(wide ? 0 : empty ? 66 : 66 + 72);
  const inner = Math.min(contentWidth, 1144) - 64;
  const columns = wide ? Math.max(1, Math.floor((inner + 16) / 336)) : 1;
  const cardWidth = wide ? (inner - 16 * (columns - 1)) / columns : undefined;
  return (
    <View className="flex-1 bg-background">
      <FlatList
        key={columns}
        data={lists}
        numColumns={columns}
        keyExtractor={(list) => list.id}
        columnWrapperStyle={columns > 1 ? { gap: 16 } : undefined}
        contentContainerStyle={{
          width: "100%",
          maxWidth: wide ? 1144 : 640,
          alignSelf: "center",
          gap: wide ? 16 : 12,
          paddingTop: top,
          paddingHorizontal: wide ? 32 : 20,
          paddingBottom: wide ? 32 : 104,
        }}
        ListHeaderComponent={
          <View className="min-h-[52px] flex-row items-center gap-item pb-stack">
            <T variant="title" className={wide ? "flex-1 text-[34px] leading-[40px]" : "flex-1"}>
              Listas
            </T>
            {wide && !empty ? (
              <Button icon="add" onPress={() => setNaming(true)}>
                Nueva lista
              </Button>
            ) : null}
          </View>
        }
        renderItem={({ item }) => <ListCard list={item} products={products} width={cardWidth} />}
        ListEmptyComponent={
          <EmptyState
            picture={art.emptyBasket}
            title="Todavía no hay listas"
            message="Crea una para el súper, la farmacia o una fiesta. Todos en casa la verán."
          >
            <Button icon="add" onPress={() => setNaming(true)}>
              Crear la primera lista
            </Button>
          </EmptyState>
        }
      />
      {wide || empty ? null : (
        <FloatingAction label="Nueva lista" onPress={() => setNaming(true)} bottom={Platform.OS === "ios" ? 100 : 16} />
      )}
      <NameSheet
        open={naming}
        onClose={() => setNaming(false)}
        title="Nueva lista"
        label="Nombre de la lista"
        placeholder="Ej. Súper del sábado"
        action="Crear lista"
        emptyMessage="Escribe un nombre para la lista."
        onSave={async (name) => {
          const next = await act((repo) => repo.createList(name));
          if (next) router.push(`/lista/${next.lists[0].id}`);
          return Boolean(next);
        }}
      />
    </View>
  );
}

function ListCard({ list, products, width }: { list: ShoppingList; products: Product[]; width?: number }) {
  const { done, total, pending, ratio } = listProgress(list);
  const status = listStatus(list);
  const summary = {
    empty: "Sin productos todavía",
    ready: total === 1 ? "1 producto por comprar" : `${total} productos por comprar`,
    "in-use": pending === 1 ? "Falta 1 producto" : `Faltan ${pending} de ${total}`,
    complete: "Compra terminada",
  }[status];
  const preview = [...list.items]
    .sort((a, b) => Number(a.purchased) - Number(b.purchased))
    .slice(0, 5)
    .flatMap((item) => products.find((product) => product.id === item.productId) ?? []);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${list.name}. ${summary}`}
      onPress={() => router.push(`/lista/${list.id}`)}
      style={{ width, boxShadow: "0px 1px 3px rgba(12, 42, 115, 0.08)" }}
      className="justify-between gap-inset rounded-card bg-card p-inset active:bg-secondary"
    >
      <View className="flex-row items-center gap-stack">
        <View className="flex-1">
          <T variant="heading">{list.name}</T>
          <View className="flex-row items-center gap-inline">
            {status === "complete" ? <Icon name="check" size={18} color="primary" /> : null}
            <T variant="small" className={status === "complete" ? "text-primary" : undefined}>
              {summary}
            </T>
          </View>
        </View>
        <Icon name="next" color="mutedForeground" />
      </View>
      {preview.length > 0 ? (
        <View className="flex-row">
          {preview.map((product, i) => (
            <View key={product.id} style={{ marginLeft: i ? -8 : 0 }}>
              <Plate product={product} size={46} />
            </View>
          ))}
        </View>
      ) : null}
      {status === "in-use" ? <Progress ratio={ratio} label={`${done} de ${total} productos en el carrito`} /> : null}
    </Pressable>
  );
}

import { useMemo, useState } from "react";
import { FlatList, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { ShoppingList } from "@/features/homestock/domain/types";
import { matches } from "@/features/homestock/domain/validation";
import { useActive, useHomeStock } from "@/features/homestock/state/HomeStockProvider";
import { tick } from "@/lib/haptics";

import { Button, IconButton } from "./Button";
import { SearchField } from "./Field";
import { Plate } from "./Plate";
import { EmptyState } from "./states";
import { T } from "./Text";

/** Search the catalog and add to a list without leaving it. */
export function ProductPicker({ list, onCreate, autoFocus }: { list: ShoppingList; onCreate: (name: string) => void; autoFocus?: boolean }) {
  const { run } = useHomeStock();
  const { products } = useActive();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState("");
  const found = useMemo(
    () => products.filter((product) => matches(`${product.name} ${product.detail}`, query)),
    [products, query],
  );
  const items = new Map(list.items.map((item) => [item.productId, item]));
  return (
    <View className="flex-1">
      <View className="px-margin pb-stack">
        <SearchField label="Buscar en el catálogo" placeholder="Buscar en el catálogo" value={query} onChangeText={setQuery} autoFocus={autoFocus} />
      </View>
      <FlatList
        data={found}
        extraData={list}
        keyExtractor={(product) => product.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: insets.bottom + 20 }}
        renderItem={({ item: product }) => {
          const item = items.get(product.id);
          return (
            <View className="min-h-[64px] flex-row items-center gap-item">
              <Plate product={product} size={44} />
              <View className="flex-1">
                <T variant="strong">{product.name}</T>
                {product.detail ? <T variant="small">{product.detail}</T> : null}
              </View>
              {item ? (
                <View className="flex-row items-center">
                  <IconButton
                    icon={item.quantity > 1 ? "remove" : "delete"}
                    label={item.quantity > 1 ? `Restar uno a ${product.name}` : `Quitar ${product.name} de la lista`}
                    onPress={() => {
                      tick();
                      run((repo) =>
                        item.quantity > 1
                          ? repo.setItemQuantity(list.id, item.id, item.quantity - 1)
                          : repo.removeItem(list.id, item.id),
                      );
                    }}
                  />
                  <T variant="strong" className="min-w-[28px] text-center" style={{ fontVariant: ["tabular-nums"] }} accessibilityLabel={`Cantidad ${item.quantity}`}>
                    {item.quantity}
                  </T>
                  <IconButton
                    icon="add"
                    label={`Sumar uno a ${product.name}`}
                    disabled={item.quantity >= 9999}
                    onPress={() => {
                      tick();
                      run((repo) => repo.setItemQuantity(list.id, item.id, item.quantity + 1));
                    }}
                  />
                </View>
              ) : (
                <IconButton
                  icon="add"
                  label={`Agregar ${product.name}`}
                  filled
                  color="primary"
                  onPress={() => {
                    tick();
                    run((repo) => repo.addItem(list.id, product.id, product.usualQuantity));
                  }}
                />
              )}
            </View>
          );
        }}
        ListEmptyComponent={
          <EmptyState
            title={query ? `No encontramos “${query.trim()}”` : "Tu catálogo está vacío"}
            message={query ? "Créalo y lo agregamos a esta lista." : "Crea un producto y lo agregamos a esta lista."}
          />
        }
        ListFooterComponent={
          <Button variant={found.length ? "quiet" : "primary"} icon="add" className="mt-stack" onPress={() => onCreate(query.trim())}>
            {query.trim() ? `Crear “${query.trim()}”` : "Crear un producto nuevo"}
          </Button>
        }
      />
    </View>
  );
}

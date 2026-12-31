import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { FlatList, Platform, ScrollView, type TextInputInstance, View } from "react-native";

import { Button, FloatingAction, IconButton } from "@/components/homestock/Button";
import { CategoryChips, CategoryRail } from "@/components/homestock/CategorySelector";
import { SearchField } from "@/components/homestock/Field";
import { KeyboardArea, useAppLayout, useTabTop } from "@/components/homestock/layout";
import { ProductCard } from "@/components/homestock/ProductCard";
import { EmptyState } from "@/components/homestock/states";
import { T } from "@/components/homestock/Text";
import { art } from "@/components/homestock/visuals";
import { useToastClearance } from "@/components/ui/Toast";
import { matches } from "@/features/homestock/domain/validation";
import { useActive, useHomeStock } from "@/features/homestock/state/HomeStockProvider";

const GAP = 12;
const RAIL = 236;

export default function Catalog() {
  const { categories } = useHomeStock();
  const { products } = useActive();
  const { wide, contentWidth } = useAppLayout();
  const top = useTabTop();
  const { buscar } = useLocalSearchParams<{ buscar?: string }>();
  const search = useRef<TextInputInstance>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const empty = products.length === 0;

  // Coming from "Buscar en el catálogo" the person is about to type.
  useEffect(() => {
    if (buscar) search.current?.focus();
  }, [buscar]);
  useToastClearance(wide ? 0 : empty ? 66 : 66 + 72);

  const searched = useMemo(
    () => products.filter((product) => matches(`${product.name} ${product.detail}`, query)),
    [products, query],
  );
  const shown = category ? searched.filter((product) => product.categoryId === category) : searched;
  const counts = useMemo(() => {
    const count = new Map<string | null, number>([[null, searched.length]]);
    for (const product of searched) count.set(product.categoryId, (count.get(product.categoryId) ?? 0) + 1);
    return count;
  }, [searched]);

  const page = Math.min(contentWidth, 1240);
  const gridWidth = wide ? page - 64 - RAIL - 32 : page - 40;
  const columns = Math.max(2, Math.floor((gridWidth + GAP) / ((wide ? 176 : 156) + GAP)));
  const cardWidth = (gridWidth - GAP * (columns - 1)) / columns;
  const create = () => router.push("/producto/nuevo");
  const categoryName = categories.find((entry) => entry.id === category)?.name;

  const heading = (
    <View className="gap-margin pb-margin">
      <View className="flex-row items-center gap-stack">
        <T variant="title" className={wide ? "flex-1 text-[34px] leading-[40px]" : "flex-1"}>
          Catálogo
        </T>
        {wide ? (
          <>
            <Button variant="secondary" icon="tag" onPress={() => router.push("/categorias")}>
              Categorías
            </Button>
            <Button icon="add" onPress={create}>
              Agregar producto
            </Button>
          </>
        ) : (
          <IconButton icon="tag" label="Administrar categorías" filled onPress={() => router.push("/categorias")} />
        )}
      </View>
      {empty ? null : (
        <SearchField ref={search} label="Buscar productos" placeholder="¿Qué buscas?" value={query} onChangeText={setQuery} />
      )}
      {empty || wide ? null : <CategoryChips categories={categories} value={category} onChange={setCategory} />}
    </View>
  );

  return (
    <KeyboardArea>
      <View className="flex-1 bg-background">
        <View className="w-full flex-1 flex-row self-center" style={{ maxWidth: 1240, paddingHorizontal: wide ? 32 : 0, gap: 32 }}>
          {wide && !empty ? (
            <ScrollView style={{ width: RAIL, flexGrow: 0, flexShrink: 0 }} contentContainerStyle={{ paddingTop: top + 76, paddingBottom: 32 }}>
              <CategoryRail categories={categories} value={category} onChange={setCategory} counts={counts} />
            </ScrollView>
          ) : null}
          <FlatList
            key={columns}
            style={{ flex: 1 }}
            data={shown}
            numColumns={columns}
            keyExtractor={(product) => product.id}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            columnWrapperStyle={{ gap: GAP }}
            contentContainerStyle={{ gap: GAP, paddingTop: top, paddingHorizontal: wide ? 0 : 20, paddingBottom: wide ? 32 : 104 }}
            ListHeaderComponent={heading}
            renderItem={({ item }) => (
              <ProductCard product={item} width={cardWidth} onPress={() => router.push(`/producto/${item.id}`)} />
            )}
            ListEmptyComponent={
              empty ? (
                <EmptyState
                  picture={art.jars}
                  title="Tu catálogo empieza aquí"
                  message="Agrega lo que siempre compran en casa. Después, armar una lista toma segundos."
                >
                  <Button icon="add" onPress={create}>
                    Agregar el primer producto
                  </Button>
                </EmptyState>
              ) : query ? (
                <EmptyState
                  title={`No encontramos “${query.trim()}”`}
                  message={categoryName ? `Buscamos en ${categoryName}. Prueba en todo el catálogo o créalo.` : "Revisa cómo está escrito o créalo ahora."}
                >
                  <Button
                    icon="add"
                    onPress={() => router.push({ pathname: "/producto/nuevo", params: { nombre: query.trim() } })}
                  >{`Crear “${query.trim()}”`}</Button>
                  <Button
                    variant="quiet"
                    onPress={() => {
                      if (category) setCategory(null);
                      else setQuery("");
                    }}
                  >
                    {category ? "Buscar en todo el catálogo" : "Borrar búsqueda"}
                  </Button>
                </EmptyState>
              ) : (
                <EmptyState title={`Nada en ${categoryName} todavía`} message="Los productos de esta categoría aparecerán aquí.">
                  <Button icon="add" onPress={() => router.push({ pathname: "/producto/nuevo", params: { categoria: category } })}>
                    Agregar producto
                  </Button>
                </EmptyState>
              )
            }
          />
        </View>
        {wide || empty ? null : <FloatingAction label="Agregar" onPress={create} bottom={Platform.OS === "ios" ? 100 : 16} />}
      </View>
    </KeyboardArea>
  );
}

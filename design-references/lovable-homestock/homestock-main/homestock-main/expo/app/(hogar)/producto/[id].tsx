import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { View } from "react-native";

import { Button, IconButton } from "@/components/homestock/Button";
import { goBack, Page, TopBar, useAppLayout } from "@/components/homestock/layout";
import { NameSheet } from "@/components/homestock/NameSheet";
import { Plate } from "@/components/homestock/Plate";
import { Row, RowGroup } from "@/components/homestock/Row";
import { ConfirmDialog, Sheet } from "@/components/homestock/Sheet";
import { EmptyState } from "@/components/homestock/states";
import { T } from "@/components/homestock/Text";
import { categoryIcon } from "@/components/homestock/visuals";
import { useActive, useHomeStock } from "@/features/homestock/state/HomeStockProvider";
import { useAction } from "@/features/homestock/state/useAction";

export default function ProductDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { categories } = useHomeStock();
  const { products, lists } = useActive();
  const { act, busy, toast } = useAction();
  const { wide } = useAppLayout();
  const [choosing, setChoosing] = useState(false);
  const [naming, setNaming] = useState(false);
  const [archiving, setArchiving] = useState(false);
  const product = products.find((entry) => entry.id === id);

  if (!product)
    return (
      <View className="flex-1 bg-background">
        <TopBar title="Producto" back="/catalogo" />
        <EmptyState title="Este producto ya no está en tu catálogo" message="Puede que alguien en casa lo haya archivado.">
          <Button onPress={() => router.replace("/catalogo")}>Ver el catálogo</Button>
        </EmptyState>
      </View>
    );

  const category = categories.find((entry) => entry.id === product.categoryId);
  const inLists = lists.flatMap((list) => {
    const item = list.items.find((entry) => entry.productId === product.id);
    return item ? [{ list, item }] : [];
  });
  const others = lists.filter((list) => !inLists.some((entry) => entry.list.id === list.id));
  const addTo = async (listId: string, name: string) => {
    if (await act((repo) => repo.addItem(listId, product.id, product.usualQuantity))) {
      setChoosing(false);
      toast.show({ message: `${product.name} va en ${name}` });
    }
  };

  return (
    <Page
      title="Producto"
      back="/catalogo"
      maxWidth={wide ? 760 : 640}
      actions={<IconButton icon="edit" label="Editar producto" onPress={() => router.push(`/producto/editar/${product.id}`)} />}
      footer={
        <Button icon="add" onPress={() => (lists.length ? setChoosing(true) : setNaming(true))}>
          Agregar a una lista
        </Button>
      }
    >
      <View className={wide ? "flex-row items-center gap-group" : "items-center gap-margin"}>
        <Plate product={product} size={wide ? 220 : 196} />
        <View className={wide ? "flex-1 gap-inline" : "items-center gap-inline"}>
          <T variant="display" className={wide ? undefined : "text-center"}>
            {product.name}
          </T>
          {product.detail ? <T className={wide ? "text-muted-foreground" : "text-center text-muted-foreground"}>{product.detail}</T> : null}
        </View>
      </View>
      <RowGroup>
        <Row icon={categoryIcon(product.categoryId)} title={category?.name ?? "Sin categoría"} detail="Categoría" />
        <Row icon="basket" title={String(product.usualQuantity)} detail="Cantidad que suelen comprar" />
      </RowGroup>
      {inLists.length > 0 ? (
        <RowGroup title="Está en">
          {inLists.map(({ list, item }) => (
            <Row
              key={list.id}
              icon="lists"
              title={list.name}
              detail={item.purchased ? "Ya en el carrito" : `Cantidad: ${item.quantity}`}
              onPress={() => router.push(`/lista/${list.id}`)}
            />
          ))}
        </RowGroup>
      ) : null}
      <Button variant="quiet" icon="archive" className="self-center" onPress={() => setArchiving(true)}>
        Archivar producto
      </Button>

      <Sheet open={choosing} onClose={() => setChoosing(false)} title="¿A qué lista?">
        <View className="-mx-inset">
          {others.map((list) => (
            <Row key={list.id} icon="lists" title={list.name} disabled={busy} onPress={() => addTo(list.id, list.name)} />
          ))}
          {others.length === 0 ? <T className="px-inset pb-stack text-muted-foreground">Ya está en todas tus listas.</T> : null}
          <Row
            icon="add"
            title="Crear una lista nueva"
            onPress={() => {
              setChoosing(false);
              setNaming(true);
            }}
          />
        </View>
      </Sheet>
      <NameSheet
        open={naming}
        onClose={() => setNaming(false)}
        title="Nueva lista"
        label="Nombre de la lista"
        placeholder="Ej. Súper del sábado"
        action={`Crear y agregar ${product.name}`}
        emptyMessage="Escribe un nombre para la lista."
        onSave={async (name) => {
          const next = await act((repo) => repo.createList(name));
          if (!next) return false;
          await addTo(next.lists[0].id, name);
          return true;
        }}
      />
      <ConfirmDialog
        open={archiving}
        onClose={() => setArchiving(false)}
        title={`¿Archivar ${product.name}?`}
        message={`Dejará de aparecer en el catálogo${inLists.length ? ", pero seguirá en las listas donde ya está" : ""}. Por ahora no se puede recuperar desde HomeStock.`}
        confirmLabel="Archivar"
        onConfirm={async () => {
          const { name } = product;
          if (!(await act((repo) => repo.archiveProduct(product.id)))) return;
          goBack("/catalogo");
          toast.show({ message: `Archivaste ${name}` });
        }}
      />
    </Page>
  );
}

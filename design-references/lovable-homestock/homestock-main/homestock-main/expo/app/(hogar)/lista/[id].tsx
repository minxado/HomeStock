import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { SectionList, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button, IconButton } from "@/components/homestock/Button";
import { Enamel } from "@/components/homestock/Enamel";
import { QuantityField } from "@/components/homestock/Field";
import { goBack, KeyboardArea, TopBar, useAppLayout } from "@/components/homestock/layout";
import { NameSheet } from "@/components/homestock/NameSheet";
import { ProductPicker } from "@/components/homestock/ProductPicker";
import { Progress } from "@/components/homestock/Progress";
import { Row } from "@/components/homestock/Row";
import { ConfirmDialog, Sheet } from "@/components/homestock/Sheet";
import { ShoppingItemRow } from "@/components/homestock/ShoppingItemRow";
import { EmptyState } from "@/components/homestock/states";
import { T } from "@/components/homestock/Text";
import { art } from "@/components/homestock/visuals";
import { useToastClearance } from "@/components/ui/Toast";
import { canArchive, groupItems, type ItemGroup, type ItemWithProduct, listProgress, listStatus } from "@/features/homestock/domain/lists";
import { checkQuantity } from "@/features/homestock/domain/validation";
import { useActive, useHomeStock } from "@/features/homestock/state/HomeStockProvider";
import { useAction } from "@/features/homestock/state/useAction";
import { success, tick } from "@/lib/haptics";

export default function ListDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { products, categories, run } = useHomeStock();
  const { lists } = useActive();
  const { act, toast } = useAction();
  const { wide } = useAppLayout();
  const insets = useSafeAreaInsets();
  const scroll = useRef<SectionList<ItemWithProduct, ItemGroup>>(null);
  const [adding, setAdding] = useState(false);
  const [options, setOptions] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [archiving, setArchiving] = useState(false);
  const [editing, setEditing] = useState<ItemWithProduct | null>(null);
  const list = lists.find((entry) => entry.id === id);
  const status = list ? listStatus(list) : "empty";
  const before = useRef(status);
  useToastClearance(wide ? 0 : 76);

  // The last product is usually marked at the bottom of the screen; the result is at the top.
  useEffect(() => {
    if (status === "complete" && before.current === "in-use") {
      success();
      scroll.current?.getScrollResponder()?.scrollTo({ y: 0, animated: true });
    }
    before.current = status;
  }, [status]);

  if (!list)
    return (
      <View className="flex-1 bg-background">
        <TopBar title="Lista" back="/listas" />
        <EmptyState title="Esta lista ya no está disponible" message="Puede que alguien en casa la haya archivado.">
          <Button onPress={() => router.replace("/listas")}>Ver mis listas</Button>
        </EmptyState>
      </View>
    );

  const { done, total, pending, ratio } = listProgress(list);
  const archivable = canArchive(list);
  const createProduct = (nombre: string) => {
    setAdding(false);
    router.push({ pathname: "/producto/nuevo", params: { nombre, lista: list.id } });
  };

  const summary =
    status === "complete" ? (
      <Enamel className="mb-stack items-center gap-item p-margin">
        <Image source={art.fullBasket} style={{ width: 150, height: 150 }} contentFit="contain" alt="" />
        <T variant="title" className="text-center text-enamel-foreground" aria-live="polite">
          ¡Listo, ya tienes todo!
        </T>
        <T className="text-center text-enamel-muted">
          {total === 1 ? "1 producto en el carrito." : `${total} productos en el carrito.`} Archiva la lista si ya no la necesitas.
        </T>
        <View className="mt-stack w-full gap-inline">
          <Button variant="plate" icon="archive" onPress={() => setArchiving(true)}>
            Archivar lista
          </Button>
          <Button variant="enamel" onPress={() => goBack("/listas")}>
            Dejarla por ahora
          </Button>
        </View>
      </Enamel>
    ) : total > 0 ? (
      <View className="gap-stack pb-stack">
        <Progress ratio={ratio} label={`${done} de ${total} productos en el carrito`} />
        <T variant="small">
          {done === 0
            ? "Toca cada producto cuando lo pongas en el carrito."
            : pending === 1
              ? "Falta 1 producto"
              : `Faltan ${pending} de ${total} productos`}
        </T>
      </View>
    ) : undefined;

  return (
    <KeyboardArea>
      <View className="flex-1 bg-background">
        <TopBar
          title={list.name}
          back="/listas"
          actions={<IconButton icon="more" label="Opciones de la lista" onPress={() => setOptions(true)} />}
        />
        <View className="w-full flex-1 flex-row self-center" style={{ maxWidth: 1080, paddingHorizontal: wide ? 32 : 0, gap: 40 }}>
          <SectionList
            ref={scroll}
            style={{ flex: 1 }}
            sections={groupItems(list, products, categories)}
            keyExtractor={(item) => item.id}
            stickySectionHeadersEnabled={false}
            contentContainerStyle={{
              width: "100%",
              maxWidth: 640,
              alignSelf: "center",
              paddingHorizontal: wide ? 0 : 20,
              paddingTop: 12,
              paddingBottom: 32,
            }}
            ListHeaderComponent={summary}
            renderSectionHeader={({ section }) => (
              <T variant="heading" className="pb-inline pt-margin">
                {section.title}
              </T>
            )}
            renderItem={({ item }) => (
              <ShoppingItemRow
                item={item}
                onToggle={() => {
                  tick();
                  run((repo) => repo.setItemPurchased(list.id, item.id, !item.purchased));
                }}
                onQuantity={() => setEditing(item)}
              />
            )}
            ListEmptyComponent={
              <EmptyState
                picture={art.emptyBasket}
                title="¿Qué van a comprar?"
                message={wide ? "Elige productos del catálogo, aquí al lado." : "Agrega productos de tu catálogo o crea nuevos."}
              />
            }
          />
          {wide ? (
            <View className="mb-group mt-item overflow-hidden rounded-card bg-card pt-inset" style={{ width: 380, boxShadow: "0px 1px 3px rgba(12, 42, 115, 0.08)" }}>
              <T variant="heading" className="px-margin pb-item">
                Agregar productos
              </T>
              <ProductPicker list={list} onCreate={createProduct} />
            </View>
          ) : null}
        </View>
        {wide ? null : (
          <View className="bg-background px-margin pt-stack" style={{ paddingBottom: insets.bottom + 12 }}>
            <Button icon="add" variant={status === "complete" ? "secondary" : "primary"} onPress={() => setAdding(true)}>
              Agregar productos
            </Button>
          </View>
        )}
      </View>

      <Sheet open={adding} onClose={() => setAdding(false)} title="Agregar productos" tall>
        <ProductPicker list={list} onCreate={createProduct} />
      </Sheet>

      <Sheet open={editing !== null} onClose={() => setEditing(null)} title={editing?.product.name ?? ""}>
        {editing ? (
          <QuantityEditor
            item={editing}
            onSave={async (quantity) => {
              if (await act((repo) => repo.setItemQuantity(list.id, editing.id, quantity))) setEditing(null);
            }}
            onRemove={async () => {
              const { product, quantity, purchased } = editing;
              if (!(await act((repo) => repo.removeItem(list.id, editing.id)))) return;
              setEditing(null);
              toast.show({
                message: `Quitaste ${product.name}`,
                // An archived product can stay in a list but cannot be added again.
                action: product.archived
                  ? undefined
                  : {
                      label: "Deshacer",
                      onPress: async () => {
                        const next = await act((repo) => repo.addItem(list.id, product.id, quantity));
                        const back = next?.lists.find((entry) => entry.id === list.id)?.items.find((entry) => entry.productId === product.id);
                        if (purchased && back) act((repo) => repo.setItemPurchased(list.id, back.id, true));
                      },
                    },
              });
            }}
          />
        ) : null}
      </Sheet>

      <Sheet open={options} onClose={() => setOptions(false)} title={list.name}>
        <View className="-mx-inset">
          <Row
            icon="edit"
            title="Cambiar nombre"
            onPress={() => {
              setOptions(false);
              setRenaming(true);
            }}
          />
          <Row
            icon="archive"
            title="Archivar lista"
            detail={archivable ? undefined : "Está en uso. Termina la compra para archivarla."}
            disabled={!archivable}
            onPress={() => {
              setOptions(false);
              setArchiving(true);
            }}
          />
        </View>
      </Sheet>

      <NameSheet
        open={renaming}
        onClose={() => setRenaming(false)}
        title="Cambiar nombre"
        label="Nombre de la lista"
        placeholder="Ej. Súper del sábado"
        action="Guardar"
        emptyMessage="Escribe un nombre para la lista."
        initial={list.name}
        onSave={async (name) => Boolean(await act((repo) => repo.renameList(list.id, name)))}
      />
      <ConfirmDialog
        open={archiving}
        onClose={() => setArchiving(false)}
        title={`¿Archivar ${list.name}?`}
        message="Dejará de aparecer en Listas para todos en casa. Por ahora no se puede recuperar desde HomeStock."
        confirmLabel="Archivar"
        onConfirm={async () => {
          if (!(await act((repo) => repo.archiveList(list.id)))) return;
          setArchiving(false);
          goBack("/listas");
          toast.show({ message: "Lista archivada" });
        }}
      />
    </KeyboardArea>
  );
}

function QuantityEditor({ item, onSave, onRemove }: { item: ItemWithProduct; onSave: (quantity: number) => void; onRemove: () => void }) {
  const [text, setText] = useState(String(item.quantity));
  const check = checkQuantity(text);
  const save = () => {
    if (check.error === null) onSave(check.value);
  };
  return (
    <>
      <QuantityField
        label="Cantidad"
        value={text}
        onChange={setText}
        hint={check.value === 0 ? "Con 0 se queda en la lista. Para sacarlo, usa Quitar de la lista." : undefined}
        onSubmit={save}
      />
      <View className="gap-inline">
        <Button disabled={check.error !== null} onPress={save}>
          Guardar cantidad
        </Button>
        <Button variant="quiet" icon="delete" onPress={onRemove}>
          Quitar de la lista
        </Button>
      </View>
    </>
  );
}

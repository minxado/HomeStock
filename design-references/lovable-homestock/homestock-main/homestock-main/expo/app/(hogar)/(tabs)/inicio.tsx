import { router } from "expo-router";
import { type ReactNode, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";

import { Button, IconButton } from "@/components/homestock/Button";
import { Enamel } from "@/components/homestock/Enamel";
import { Icon, type IconName } from "@/components/homestock/Icon";
import { useAppLayout, useTabTop } from "@/components/homestock/layout";
import { NameSheet } from "@/components/homestock/NameSheet";
import { Plate } from "@/components/homestock/Plate";
import { Progress } from "@/components/homestock/Progress";
import { Avatar, Row, RowGroup } from "@/components/homestock/Row";
import { T } from "@/components/homestock/Text";
import { useToastClearance } from "@/components/ui/Toast";
import { ago, greeting } from "@/features/homestock/domain/dates";
import { currentList, listProgress, listStatus } from "@/features/homestock/domain/lists";
import type { Activity, Product, ShoppingList } from "@/features/homestock/domain/types";
import { useActive, useHomeStock } from "@/features/homestock/state/HomeStockProvider";
import { useAction } from "@/features/homestock/state/useAction";

const deeds: Record<Activity["kind"], (activity: Activity) => string> = {
  "item-added": (a) => `${a.who} agregó ${a.subject} a una lista`,
  "list-created": (a) => `${a.who} creó la lista ${a.subject}`,
  "list-completed": (a) => `${a.who} terminó la compra de ${a.subject}`,
  "product-added": (a) => `${a.who} agregó ${a.subject} al catálogo`,
  "member-joined": (a) => `${a.who} se unió al hogar`,
};

export default function Home() {
  const { user, household, activity } = useHomeStock();
  const { products, lists } = useActive();
  const { wide } = useAppLayout();
  const top = useTabTop();
  const { act, toast } = useAction();
  useToastClearance(wide ? 0 : 66);
  const [naming, setNaming] = useState(false);
  const list = currentList(lists);
  const inList = new Set(list?.items.map((item) => item.productId));
  const missing = list ? products.filter((product) => !inList.has(product.id)).slice(0, 10) : [];
  const alone = household?.members.length === 1;
  const starting = products.length === 0 || lists.length === 0 || (alone && activity.length < 6);

  const add = async (target: ShoppingList, product: Product) => {
    const next = await act((repo) => repo.addItem(target.id, product.id, product.usualQuantity));
    const item = next?.lists.find((entry) => entry.id === target.id)?.items.find((entry) => entry.productId === product.id);
    if (item)
      toast.show({
        message: `${product.name} va en ${target.name}`,
        action: { label: "Deshacer", onPress: () => act((repo) => repo.removeItem(target.id, item.id)) },
      });
  };

  const main = (
    <View className="gap-group" style={wide ? { flex: 3, minWidth: 0 } : undefined}>
      <CurrentShopping list={list} products={products} onCreate={() => setNaming(true)} />
      <View className="flex-row gap-stack">
        <Shortcut icon="lists" label="Crear una lista" onPress={() => setNaming(true)} />
        <Shortcut icon="add" label="Agregar un producto" onPress={() => router.push("/producto/nuevo")} />
        <Shortcut icon="search" label="Buscar en el catálogo" onPress={() => router.navigate({ pathname: "/catalogo", params: { buscar: String(Date.now()) } })} />
      </View>
      {list && missing.length > 0 ? (
        <View className="gap-item">
          <View>
            <T variant="heading">¿Falta algo?</T>
            <T variant="small">{`Toca + para sumarlo a ${list.name}.`}</T>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ marginHorizontal: wide ? 0 : -20 }}
            contentContainerStyle={{ paddingHorizontal: wide ? 0 : 20, gap: 8 }}
          >
            {missing.map((product) => (
              <Pressable
                key={product.id}
                accessibilityRole="button"
                accessibilityLabel={`Agregar ${product.name} a ${list.name}`}
                onPress={() => add(list, product)}
                className="w-[104px] items-center gap-stack rounded-card py-stack active:bg-secondary"
              >
                <View>
                  <Plate product={product} size={80} />
                  <View className="absolute -bottom-[2px] -right-[2px] h-[30px] w-[30px] items-center justify-center rounded-full border-2 border-background bg-primary">
                    <Icon name="add" size={18} color="primaryForeground" />
                  </View>
                </View>
                <T variant="label" className="text-center">
                  {product.name}
                </T>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      ) : null}
    </View>
  );

  const side = (
    <View className="gap-group" style={wide ? { flex: 2, minWidth: 0 } : undefined}>
      {starting ? (
        <RowGroup title="Primeros pasos">
          <Step done={products.length > 0} title="Agrega tu primer producto" detail="Lo que siempre compran en casa" onPress={() => router.push("/producto/nuevo")} />
          <Step done={lists.length > 0} title="Crea una lista de compras" detail="Para el súper, la farmacia o una fiesta" onPress={() => setNaming(true)} />
          <Step done={!alone} title="Invita a tu familia" detail="Comparte el código de tu hogar" onPress={() => router.push("/hogar")} />
        </RowGroup>
      ) : null}
      {activity.length > 0 ? (
        <View className="gap-item">
          <T variant="heading">Lo último en casa</T>
          <View className="gap-item">
            {activity.slice(0, 4).map((entry) => (
              <View key={entry.id} className="flex-row items-center gap-item">
                <Avatar name={entry.who} />
                <View className="flex-1">
                  <T>{deeds[entry.kind](entry)}</T>
                  <T variant="small">{ago(entry.at)}</T>
                </View>
              </View>
            ))}
          </View>
        </View>
      ) : null}
    </View>
  );

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        contentContainerStyle={{
          width: "100%",
          maxWidth: wide ? 1144 : 640,
          alignSelf: "center",
          paddingTop: top,
          paddingHorizontal: wide ? 32 : 20,
          paddingBottom: 32,
          gap: wide ? 32 : 20,
        }}
      >
        <View className="flex-row items-start gap-item">
          <View className="flex-1">
            <T variant="title" className={wide ? "text-[34px] leading-[40px]" : undefined}>
              {`${greeting()}, ${user?.name.split(" ")[0]}`}
            </T>
            <Pressable
              accessibilityRole="link"
              accessibilityLabel={`${household?.name}. Abrir ajustes del hogar`}
              onPress={() => router.push("/hogar")}
              className="min-h-[44px] flex-row items-center gap-[6px] self-start active:opacity-70"
            >
              <Icon name="home" size={18} color="mutedForeground" />
              <T className="text-muted-foreground">{household?.name}</T>
              <Icon name="next" size={18} color="mutedForeground" />
            </Pressable>
          </View>
          {wide ? null : <IconButton icon="person" label="Tu cuenta" filled onPress={() => router.push("/cuenta")} />}
        </View>
        {wide ? (
          <View className="flex-row items-start gap-pause">
            {main}
            {side}
          </View>
        ) : (
          <View className="gap-group">
            {main}
            {side}
          </View>
        )}
      </ScrollView>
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

function CurrentShopping({ list, products, onCreate }: { list?: ShoppingList; products: Product[]; onCreate: () => void }) {
  if (!list)
    return (
      <Enamel className="gap-margin p-margin">
        <View className="gap-inline">
          <T variant="title" className="text-enamel-foreground">
            ¿Qué hace falta en casa?
          </T>
          <T className="text-enamel-muted">Anótenlo juntos y nadie vuelve del súper sin la leche.</T>
        </View>
        <Button variant="plate" icon="add" onPress={onCreate}>
          Crear una lista
        </Button>
      </Enamel>
    );
  const status = listStatus(list);
  const { done, total, pending, ratio } = listProgress(list);
  const waiting = list.items
    .filter((item) => !item.purchased)
    .flatMap((item) => products.find((product) => product.id === item.productId) ?? []);
  return (
    <Enamel className="gap-margin p-margin">
      <View className="gap-inline">
        <T variant="label" className="text-enamel-muted">
          {status === "in-use" ? "Compra en curso" : "Próxima compra"}
        </T>
        <T variant="title" className="text-[30px] leading-[36px] text-enamel-foreground">
          {list.name}
        </T>
      </View>
      {waiting.length > 0 ? (
        <View className="flex-row items-center" accessible accessibilityLabel={`Faltan: ${waiting.map((product) => product.name).join(", ")}`}>
          {waiting.slice(0, 4).map((product, i) => (
            <View key={product.id} style={{ marginLeft: i ? -10 : 0 }}>
              <Plate product={product} size={60} />
            </View>
          ))}
          {waiting.length > 4 ? (
            <T variant="strong" className="ml-item text-enamel-foreground">{`y ${waiting.length - 4} más`}</T>
          ) : null}
        </View>
      ) : null}
      {status === "in-use" ? (
        <View className="gap-stack">
          <Progress onEnamel ratio={ratio} label={`${done} de ${total} productos en el carrito`} />
          <T variant="small" className="text-enamel-muted">
            {pending === 1 ? "Falta 1 producto" : `Faltan ${pending} de ${total} productos`}
          </T>
        </View>
      ) : null}
      <Button variant="plate" onPress={() => router.push(`/lista/${list.id}`)}>
        {status === "in-use" ? "Seguir comprando" : status === "empty" ? "Agregar productos" : "Empezar a comprar"}
      </Button>
    </Enamel>
  );
}

function Shortcut({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className="min-h-[96px] flex-1 justify-between gap-stack rounded-card bg-secondary p-[14px] active:opacity-75"
    >
      <Icon name={icon} size={24} color="primary" />
      <T variant="label">{label}</T>
    </Pressable>
  );
}

function Step({ done, title, detail, onPress }: { done: boolean; title: string; detail: string; onPress: () => void }): ReactNode {
  return (
    <Row
      leading={
        <View className={`h-[28px] w-[28px] items-center justify-center rounded-full border-2 ${done ? "border-primary bg-primary" : "border-field"}`}>
          {done ? <Icon name="check" size={18} color="primaryForeground" /> : null}
        </View>
      }
      title={title}
      detail={done ? "Listo" : detail}
      onPress={done ? undefined : onPress}
    />
  );
}

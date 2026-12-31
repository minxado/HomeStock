import { router, usePreventRemove } from "expo-router";
import { useEffect, useState } from "react";

import type { Product, ProductDraft } from "@/features/homestock/domain/types";
import { checkName, checkQuantity } from "@/features/homestock/domain/validation";
import { useActive, useHomeStock } from "@/features/homestock/state/HomeStockProvider";

import { Button } from "./Button";
import { CategoryField } from "./CategorySelector";
import { QuantityField, TextField } from "./Field";
import { Page } from "./layout";
import { ConfirmDialog } from "./Sheet";

type Props = {
  title: string;
  action: string;
  back: "/catalogo" | "/listas";
  product?: Product;
  initialName?: string;
  initialCategory?: string;
  busy: boolean;
  /** Resolves true when it was saved; the screen then closes. */
  onSave: (draft: ProductDraft) => Promise<boolean>;
};

/** Creates and edits a product. What can be checked while typing is checked while typing. */
export function ProductForm({ title, action, back, product, initialName = "", initialCategory, busy, onSave }: Props) {
  const { categories } = useHomeStock();
  const { products } = useActive();
  const start = {
    name: product?.name ?? initialName,
    categoryId: product?.categoryId ?? initialCategory ?? null,
    detail: product?.detail ?? "",
    quantity: String(product?.usualQuantity ?? 1),
  };
  const [name, setName] = useState(start.name);
  const [categoryId, setCategoryId] = useState<string | null>(start.categoryId);
  const [detail, setDetail] = useState(start.detail);
  const [quantity, setQuantity] = useState(start.quantity);
  const [touched, setTouched] = useState(Boolean(initialName));
  const [tried, setTried] = useState(false);
  const [saved, setSaved] = useState(false);
  const [leave, setLeave] = useState<(() => void) | null>(null);
  const [leaving, setLeaving] = useState(false);

  const nameError = checkName(name, {
    empty: "Escribe el nombre del producto.",
    taken: products.filter((other) => other.id !== product?.id).map((other) => other.name),
    takenMessage: "Ya tienes un producto con ese nombre.",
  });
  const quantityCheck = checkQuantity(quantity);
  const categoryError = categoryId ? null : "Elige una categoría.";
  const dirty =
    name !== start.name || categoryId !== start.categoryId || detail !== start.detail || quantity !== start.quantity;

  usePreventRemove(dirty && !saved && !leaving, ({ repeat }) => setLeave(() => repeat));
  // Both wait for the guard above to be off before the screen goes.
  useEffect(() => {
    if (saved) {
      if (router.canGoBack()) router.back();
      else router.replace(back);
    }
  }, [saved, back]);
  useEffect(() => {
    if (leaving) leave?.();
  }, [leaving, leave]);

  const save = async () => {
    setTouched(true);
    setTried(true);
    if (nameError || categoryError || quantityCheck.error !== null || !categoryId) return;
    if (await onSave({ name, categoryId, detail, usualQuantity: quantityCheck.value })) setSaved(true);
  };

  return (
    <Page
      title={title}
      back={back}
      footer={
        <Button busy={busy} onPress={save}>
          {action}
        </Button>
      }
    >
      <TextField
        label="Nombre"
        placeholder="Ej. Leche entera"
        value={name}
        onChangeText={(text) => {
          setName(text);
          setTouched(true);
        }}
        error={touched ? nameError : null}
        autoCapitalize="sentences"
      />
      <CategoryField
        categories={categories}
        value={categoryId}
        onChange={setCategoryId}
        error={tried ? categoryError : null}
        onManage={() => router.push("/categorias")}
      />
      <TextField
        label="Marca, tamaño o detalle"
        optional
        placeholder="Ej. Botella de 1 litro"
        hint="Ayuda a que cualquiera en casa compre el correcto."
        value={detail}
        onChangeText={setDetail}
        maxLength={80}
      />
      <QuantityField
        label="Cantidad que suelen comprar"
        hint="La usamos al agregarlo a una lista. Puedes cambiarla ahí."
        value={quantity}
        onChange={setQuantity}
        onSubmit={save}
      />
      <ConfirmDialog
        open={leave !== null && !leaving}
        onClose={() => setLeave(null)}
        title="¿Salir sin guardar?"
        message="Se perderá lo que escribiste."
        cancelLabel="Seguir editando"
        confirmLabel="Salir"
        danger
        onConfirm={() => setLeaving(true)}
      />
    </Page>
  );
}

import { useLocalSearchParams } from "expo-router";

import { ProductForm } from "@/components/homestock/ProductForm";
import type { Product } from "@/features/homestock/domain/types";
import { useActive, useHomeStock } from "@/features/homestock/state/HomeStockProvider";
import { useAction } from "@/features/homestock/state/useAction";

export default function NewProduct() {
  const { nombre, lista, categoria } = useLocalSearchParams<{ nombre?: string; lista?: string; categoria?: string }>();
  const { categories } = useHomeStock();
  const { lists } = useActive();
  const { act, busy, toast } = useAction();
  const target = lists.find((list) => list.id === lista);
  const category: Product["categoryId"] | undefined = categories.find((entry) => entry.id === categoria)?.id;
  return (
    <ProductForm
      title="Nuevo producto"
      action={target ? "Crear y agregar a la lista" : "Guardar producto"}
      back={target ? "/listas" : "/catalogo"}
      initialName={nombre}
      initialCategory={category}
      busy={busy}
      onSave={async (draft) => {
        const saved = await act((repo) => repo.createProduct(draft, target?.id));
        if (saved) toast.show({ message: target ? `${draft.name.trim()} va en ${target.name}` : `${draft.name.trim()} está en tu catálogo` });
        return Boolean(saved);
      }}
    />
  );
}

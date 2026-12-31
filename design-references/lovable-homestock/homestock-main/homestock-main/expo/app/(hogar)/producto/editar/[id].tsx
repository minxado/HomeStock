import { Redirect, useLocalSearchParams } from "expo-router";

import { ProductForm } from "@/components/homestock/ProductForm";
import { useActive } from "@/features/homestock/state/HomeStockProvider";
import { useAction } from "@/features/homestock/state/useAction";

export default function EditProduct() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { products } = useActive();
  const { act, busy, toast } = useAction();
  const product = products.find((entry) => entry.id === id);
  if (!product) return <Redirect href="/catalogo" />;
  return (
    <ProductForm
      title="Editar producto"
      action="Guardar cambios"
      back="/catalogo"
      product={product}
      busy={busy}
      onSave={async (draft) => {
        const saved = await act((repo) => repo.updateProduct(product.id, draft));
        if (saved) toast.show({ message: "Cambios guardados" });
        return Boolean(saved);
      }}
    />
  );
}

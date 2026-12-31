import { useState } from "react";

import { Button } from "@/components/homestock/Button";
import { Icon } from "@/components/homestock/Icon";
import { Page } from "@/components/homestock/layout";
import { NameSheet } from "@/components/homestock/NameSheet";
import { Row, RowGroup } from "@/components/homestock/Row";
import { T } from "@/components/homestock/Text";
import { categoryIcon } from "@/components/homestock/visuals";
import type { Category } from "@/features/homestock/domain/types";
import { useActive, useHomeStock } from "@/features/homestock/state/HomeStockProvider";
import { useAction } from "@/features/homestock/state/useAction";

export default function Categories() {
  const { categories } = useHomeStock();
  const { products } = useActive();
  const { act, toast } = useAction();
  const [editing, setEditing] = useState<Category | "new" | null>(null);
  const current = editing === "new" ? null : editing;
  const count = (id: string) => {
    const total = products.filter((product) => product.categoryId === id).length;
    return total === 0 ? "Sin productos" : total === 1 ? "1 producto" : `${total} productos`;
  };
  return (
    <Page
      title="Categorías"
      back="/catalogo"
      footer={
        <Button icon="add" onPress={() => setEditing("new")}>
          Nueva categoría
        </Button>
      }
    >
      <T className="-mb-stack text-muted-foreground">Ordenan el catálogo y agrupan los productos de tus listas. Toca una para cambiar su nombre.</T>
      <RowGroup>
        {categories.map((category) => (
          <Row
            key={category.id}
            icon={categoryIcon(category.id)}
            title={category.name}
            detail={count(category.id)}
            trailing={<Icon name="edit" size={20} color="mutedForeground" />}
            onPress={() => setEditing(category)}
          />
        ))}
      </RowGroup>
      <NameSheet
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={current ? "Cambiar nombre" : "Nueva categoría"}
        label="Nombre de la categoría"
        placeholder="Ej. Congelados"
        action={current ? "Guardar" : "Crear categoría"}
        emptyMessage="Escribe un nombre para la categoría."
        initial={current?.name}
        taken={categories.filter((category) => category.id !== current?.id).map((category) => category.name)}
        takenMessage="Ya tienes una categoría con ese nombre."
        onSave={async (name) => {
          const saved = await act((repo) => (current ? repo.renameCategory(current.id, name) : repo.createCategory(name)));
          if (saved) toast.show({ message: current ? "Nombre actualizado" : `Creaste ${name}` });
          return Boolean(saved);
        }}
      />
    </Page>
  );
}

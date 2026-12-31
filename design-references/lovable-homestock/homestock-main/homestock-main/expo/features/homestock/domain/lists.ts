import type { Category, ListItem, Product, ShoppingList } from "./types";

export type ListStatus = "empty" | "ready" | "in-use" | "complete";

/**
 * A list is in use from the first purchased product until the last one.
 * This is the interface's reading of "en uso"; replace it here if the backend decides it another way.
 */
export function listStatus(list: Pick<ShoppingList, "items">): ListStatus {
  const total = list.items.length;
  const done = list.items.filter((item) => item.purchased).length;
  if (total === 0) return "empty";
  if (done === 0) return "ready";
  return done === total ? "complete" : "in-use";
}

export const canArchive = (list: Pick<ShoppingList, "items">) => listStatus(list) !== "in-use";

export function listProgress(list: Pick<ShoppingList, "items">) {
  const total = list.items.length;
  const done = list.items.filter((item) => item.purchased).length;
  return { done, total, pending: total - done, ratio: total ? done / total : 0 };
}

/** The list the family is most likely to need now: one under way, otherwise the newest with products pending. */
export function currentList(lists: ShoppingList[]): ShoppingList | undefined {
  const active = lists.filter((list) => !list.archived);
  return (
    active.find((list) => listStatus(list) === "in-use") ??
    active.find((list) => listStatus(list) === "ready") ??
    active.find((list) => listStatus(list) === "empty")
  );
}

export type ItemWithProduct = ListItem & { product: Product };
export type ItemGroup = { id: string; title: string; data: ItemWithProduct[] };

/** Pending products by category, the way they are found in the store; what is already in the cart goes last. */
export function groupItems(list: ShoppingList, products: Product[], categories: Category[]): ItemGroup[] {
  const byId = new Map(products.map((product) => [product.id, product]));
  const items = list.items.flatMap((item) => {
    const product = byId.get(item.productId);
    return product ? [{ ...item, product }] : [];
  });
  const groups = categories.map((category) => ({
    id: category.id,
    title: category.name,
    data: items.filter((item) => !item.purchased && item.product.categoryId === category.id),
  }));
  groups.push({ id: "purchased", title: "Ya en el carrito", data: items.filter((item) => item.purchased) });
  return groups.filter((group) => group.data.length > 0);
}

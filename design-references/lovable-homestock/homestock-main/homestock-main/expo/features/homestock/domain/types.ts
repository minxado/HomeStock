// The shapes the screens need. They describe the interface, not a database schema.

export type User = { id: string; name: string; email: string };

export type Household = {
  id: string;
  name: string;
  /** Only used to join this household. */
  invitationCode: string;
  members: { id: string; name: string }[];
};

export type Category = { id: string; name: string };

export type Product = {
  id: string;
  name: string;
  categoryId: string;
  /** Brand, size or anything that helps to pick the right one. */
  detail: string;
  /** Quantity suggested when the product is added to a list. */
  usualQuantity: number;
  archived: boolean;
};

export type ListItem = { id: string; productId: string; quantity: number; purchased: boolean };

export type ShoppingList = {
  id: string;
  name: string;
  createdAt: number;
  archived: boolean;
  items: ListItem[];
};

export type ActivityKind = "product-added" | "list-created" | "list-completed" | "item-added" | "member-joined";

export type Activity = { id: string; kind: ActivityKind; who: string; subject: string; at: number };

export type Snapshot = {
  /** Null while nobody is signed in. */
  user: User | null;
  /** Null when the account does not belong to a household, which is a normal state. */
  household: Household | null;
  categories: Category[];
  products: Product[];
  lists: ShoppingList[];
  activity: Activity[];
};

export type ProductDraft = Pick<Product, "name" | "categoryId" | "detail" | "usualQuantity">;

export const emptySnapshot: Snapshot = {
  user: null,
  household: null,
  categories: [],
  products: [],
  lists: [],
  activity: [],
};

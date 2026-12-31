// Stands in for the real services: it keeps the sample data on this device and never contacts a server.
import { canArchive, listStatus } from "../../domain/lists";
import { type Activity, emptySnapshot, type ProductDraft, type ShoppingList, type Snapshot } from "../../domain/types";
import { checkQuantity, cleanCode } from "../../domain/validation";
import { AppError, type HomeStockRepository } from "../repository";
import { householdSample, SAMPLE_CODE, sampleCategories, sampleUser } from "./seed";

export type SampleStorage = {
  read(): Promise<string | null>;
  write(value: string): Promise<void>;
};

const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? name;

export function createSampleRepository(storage: SampleStorage): HomeStockRepository {
  let state: Snapshot = emptySnapshot;
  let counter = 0;
  const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${counter++}`;

  async function commit(next: Snapshot) {
    state = next;
    await storage.write(JSON.stringify(state)).catch(() => {});
    // The newest state, in case another change landed while this one was being written.
    return state;
  }

  const log = (kind: Activity["kind"], subject: string): Activity[] =>
    [
      { id: newId("a"), kind, who: firstName(state.user?.name ?? ""), subject, at: Date.now() },
      ...state.activity,
    ].slice(0, 20);

  function list(id: string): ShoppingList {
    const found = state.lists.find((entry) => entry.id === id && !entry.archived);
    if (!found) throw new AppError("not-found");
    return found;
  }

  const withList = (next: ShoppingList) => state.lists.map((entry) => (entry.id === next.id ? next : entry));

  function assertQuantity(quantity: number) {
    if (checkQuantity(String(quantity)).error) throw new AppError("invalid-data");
  }

  function clean(draft: ProductDraft): ProductDraft {
    assertQuantity(draft.usualQuantity);
    if (!draft.name.trim() || !state.categories.some((category) => category.id === draft.categoryId))
      throw new AppError("invalid-data");
    return { ...draft, name: draft.name.trim(), detail: draft.detail.trim() };
  }

  return {
    isSample: true,

    async load() {
      const saved = await storage.read().catch(() => null);
      if (saved) {
        try {
          state = { ...emptySnapshot, ...(JSON.parse(saved) as Snapshot) };
        } catch {
          state = emptySnapshot;
        }
      }
      return state;
    },

    // No password is checked or stored.
    signIn: ({ email }) => commit({ ...householdSample(Date.now()), user: { ...sampleUser, email: email.trim() } }),
    signUp: ({ name, email }) =>
      commit({ ...emptySnapshot, user: { id: newId("u"), name: name.trim(), email: email.trim() } }),
    signOut: () => commit(emptySnapshot),
    requestPasswordReset: async () => ({ sent: false }),

    async updateUserName(name) {
      if (!state.user) throw new AppError("not-found");
      const user = { ...state.user, name: name.trim() };
      const household = state.household && {
        ...state.household,
        members: state.household.members.map((member) => (member.id === user.id ? { ...member, name: user.name } : member)),
      };
      return commit({ ...state, user, household });
    },

    async createHousehold(name) {
      if (!state.user) throw new AppError("not-found");
      if (state.household) throw new AppError("already-in-household");
      const random = () => "ABCDEFGHJKMNPQRSTUVWXYZ23456789"[Math.floor(Math.random() * 31)];
      return commit({
        ...state,
        household: {
          id: newId("h"),
          name: name.trim(),
          invitationCode: Array.from({ length: 8 }, random).join(""),
          members: [{ id: state.user.id, name: state.user.name }],
        },
        categories: sampleCategories,
        products: [],
        lists: [],
        activity: [],
      });
    },

    async joinHousehold(code) {
      const { user } = state;
      if (!user) throw new AppError("not-found");
      if (state.household) throw new AppError("already-in-household");
      if (cleanCode(code) !== SAMPLE_CODE) throw new AppError("invalid-code");
      const sample = householdSample(Date.now());
      const household = sample.household && {
        ...sample.household,
        members: [...sample.household.members, { id: user.id, name: user.name }],
      };
      return commit({ ...sample, user, household, activity: [...log("member-joined", ""), ...sample.activity] });
    },

    async renameHousehold(name) {
      if (!state.household) throw new AppError("not-found");
      return commit({ ...state, household: { ...state.household, name: name.trim() } });
    },

    async createProduct(draft, addToListId) {
      const product = { ...clean(draft), id: newId("p"), archived: false };
      let { lists } = state;
      if (addToListId) {
        const target = list(addToListId);
        const item = { id: newId("i"), productId: product.id, quantity: product.usualQuantity, purchased: false };
        lists = withList({ ...target, items: [...target.items, item] });
      }
      return commit({
        ...state,
        lists,
        products: [product, ...state.products],
        activity: log("product-added", product.name),
      });
    },

    async updateProduct(id, draft) {
      const next = clean(draft);
      return commit({
        ...state,
        products: state.products.map((product) => (product.id === id ? { ...product, ...next } : product)),
      });
    },

    archiveProduct: (id) =>
      commit({
        ...state,
        products: state.products.map((product) => (product.id === id ? { ...product, archived: true } : product)),
      }),

    createCategory: (name) =>
      commit({ ...state, categories: [...state.categories, { id: newId("c"), name: name.trim() }] }),
    renameCategory: (id, name) =>
      commit({
        ...state,
        categories: state.categories.map((entry) => (entry.id === id ? { ...entry, name: name.trim() } : entry)),
      }),

    createList: (name) =>
      commit({
        ...state,
        lists: [{ id: newId("l"), name: name.trim(), createdAt: Date.now(), archived: false, items: [] }, ...state.lists],
        activity: log("list-created", name.trim()),
      }),

    renameList: async (id, name) => commit({ ...state, lists: withList({ ...list(id), name: name.trim() }) }),

    async archiveList(id) {
      const target = list(id);
      if (!canArchive(target)) throw new AppError("list-in-use");
      return commit({ ...state, lists: withList({ ...target, archived: true }) });
    },

    async addItem(listId, productId, quantity) {
      assertQuantity(quantity);
      const target = list(listId);
      const product = state.products.find((entry) => entry.id === productId && !entry.archived);
      if (!product) throw new AppError("not-found");
      if (target.items.some((item) => item.productId === productId)) return state;
      const item = { id: newId("i"), productId, quantity, purchased: false };
      return commit({
        ...state,
        lists: withList({ ...target, items: [...target.items, item] }),
        activity: log("item-added", product.name),
      });
    },

    async setItemQuantity(listId, itemId, quantity) {
      assertQuantity(quantity);
      const target = list(listId);
      return commit({
        ...state,
        lists: withList({
          ...target,
          items: target.items.map((item) => (item.id === itemId ? { ...item, quantity } : item)),
        }),
      });
    },

    async setItemPurchased(listId, itemId, purchased) {
      const target = list(listId);
      const next = {
        ...target,
        items: target.items.map((item) => (item.id === itemId ? { ...item, purchased } : item)),
      };
      const completed = listStatus(target) !== "complete" && listStatus(next) === "complete";
      return commit({
        ...state,
        lists: withList(next),
        activity: completed ? log("list-completed", target.name) : state.activity,
      });
    },

    async removeItem(listId, itemId) {
      const target = list(listId);
      return commit({
        ...state,
        lists: withList({ ...target, items: target.items.filter((item) => item.id !== itemId) }),
      });
    },
  };
}

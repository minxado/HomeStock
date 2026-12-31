import type { ProductDraft, Snapshot } from "../domain/types";

/**
 * Everything the screens can ask for. The screens only know this contract, so the existing Supabase
 * services can implement it and replace the sample repository without touching the interface.
 *
 * Each call resolves with the state to show next, or rejects with an `AppError`.
 */
export interface HomeStockRepository {
  /** True when nothing reaches a server: the screens then say so instead of reporting a real result. */
  readonly isSample: boolean;

  load(): Promise<Snapshot>;

  signIn(input: { email: string; password: string }): Promise<Snapshot>;
  signUp(input: { name: string; email: string; password: string }): Promise<Snapshot>;
  signOut(): Promise<Snapshot>;
  requestPasswordReset(email: string): Promise<{ sent: boolean }>;
  updateUserName(name: string): Promise<Snapshot>;

  createHousehold(name: string): Promise<Snapshot>;
  joinHousehold(code: string): Promise<Snapshot>;
  renameHousehold(name: string): Promise<Snapshot>;

  createProduct(draft: ProductDraft, addToListId?: string): Promise<Snapshot>;
  updateProduct(id: string, draft: ProductDraft): Promise<Snapshot>;
  archiveProduct(id: string): Promise<Snapshot>;
  createCategory(name: string): Promise<Snapshot>;
  renameCategory(id: string, name: string): Promise<Snapshot>;

  createList(name: string): Promise<Snapshot>;
  renameList(id: string, name: string): Promise<Snapshot>;
  archiveList(id: string): Promise<Snapshot>;
  addItem(listId: string, productId: string, quantity: number): Promise<Snapshot>;
  setItemQuantity(listId: string, itemId: string, quantity: number): Promise<Snapshot>;
  setItemPurchased(listId: string, itemId: string, purchased: boolean): Promise<Snapshot>;
  removeItem(listId: string, itemId: string): Promise<Snapshot>;
}

export type AppErrorCode = "invalid-code" | "already-in-household" | "list-in-use" | "invalid-data" | "not-found";

export class AppError extends Error {
  constructor(readonly code: AppErrorCode) {
    super(code);
  }
}

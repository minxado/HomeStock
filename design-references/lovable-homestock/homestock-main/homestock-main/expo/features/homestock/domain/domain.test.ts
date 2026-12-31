import { describe, expect, test } from "bun:test";

import { createSampleRepository } from "../data/sample/sampleRepository";
import { canArchive } from "./lists";
import { checkQuantity } from "./validation";

const memory = () => {
  let saved: string | null = null;
  return createSampleRepository({ read: async () => saved, write: async (value) => void (saved = value) });
};
const person = { name: "Ana", email: "ana@correo.com", password: "12345678" };

test("quantities are whole numbers from 0 up", () => {
  for (const good of ["0", "1", "24"]) expect(checkQuantity(good).error).toBeNull();
  for (const bad of ["1.5", "1.", "1,5", "-1", "dos", ""]) expect(checkQuantity(bad).error).not.toBeNull();
});

test("a list in use cannot be archived", async () => {
  const item = (purchased: boolean) => ({ id: "i", productId: "p", quantity: 1, purchased });
  expect(canArchive({ items: [item(true), item(false)] })).toBe(false);
  expect(canArchive({ items: [item(false)] })).toBe(true);
  expect(canArchive({ items: [item(true)] })).toBe(true);
  const repo = memory();
  await repo.signIn(person);
  expect(repo.archiveList("l-semana")).rejects.toThrow("list-in-use");
});

describe("households", () => {
  test("creating an account does not create a household", async () => {
    expect((await memory().signUp(person)).household).toBeNull();
  });
  test("a person belongs to only one household", async () => {
    const repo = memory();
    await repo.signUp(person);
    await repo.createHousehold("Casa");
    expect(repo.joinHousehold("RIVERA24")).rejects.toThrow("already-in-household");
  });
  test("a wrong code leaves the person without a household", async () => {
    const repo = memory();
    await repo.signUp(person);
    expect(repo.joinHousehold("XXXX0000")).rejects.toThrow("invalid-code");
    expect((await repo.load()).household).toBeNull();
  });
});

test("an archived product leaves active views and stays in the lists that had it", async () => {
  const repo = memory();
  await repo.signIn(person);
  const next = await repo.archiveProduct("p-cafe");
  expect(next.products.find((product) => product.id === "p-cafe")?.archived).toBe(true);
  expect(next.lists[0].items.some((item) => item.productId === "p-cafe")).toBe(true);
  expect(repo.addItem("l-cumple", "p-cafe", 1)).rejects.toThrow("not-found");
});

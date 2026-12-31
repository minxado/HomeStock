// Sample data only. Nothing here comes from, or is sent to, a server.
import type { Activity, Category, Household, Product, ShoppingList, Snapshot, User } from "../../domain/types";

export const SAMPLE_CODE = "RIVERA24";

export const sampleUser: User = { id: "u-mariana", name: "Mariana Rivera", email: "mariana@ejemplo.com" };

export const sampleHousehold: Household = {
  id: "h-rivera",
  name: "Familia Rivera",
  invitationCode: SAMPLE_CODE,
  members: [
    { id: "u-mariana", name: "Mariana Rivera" },
    { id: "u-andres", name: "Andrés Rivera" },
    { id: "u-sofia", name: "Sofía Rivera" },
  ],
};

export const sampleCategories: Category[] = [
  { id: "c-frutas", name: "Frutas y verduras" },
  { id: "c-lacteos", name: "Lácteos y huevos" },
  { id: "c-carnes", name: "Carnes" },
  { id: "c-despensa", name: "Despensa" },
  { id: "c-panaderia", name: "Panadería" },
  { id: "c-bebidas", name: "Bebidas" },
  { id: "c-limpieza", name: "Limpieza" },
  { id: "c-cuidado", name: "Cuidado personal" },
  { id: "c-mascotas", name: "Mascotas" },
];

const product = (id: string, name: string, category: string, detail: string, usualQuantity = 1): Product => ({
  id: `p-${id}`,
  name,
  categoryId: `c-${category}`,
  detail,
  usualQuantity,
  archived: false,
});

export const sampleProducts: Product[] = [
  product("tomate", "Tomates", "frutas", "Maduros, para salsa", 6),
  product("aguacate", "Aguacates", "frutas", "Para comer en dos días", 3),
  product("platano", "Plátanos", "frutas", "Un racimo"),
  product("limon", "Limones", "frutas", "Bolsa de 1 kg"),
  product("leche", "Leche entera", "lacteos", "Botella de 1 litro", 2),
  product("huevos", "Huevos", "lacteos", "Cartón de 12"),
  product("queso", "Queso fresco", "lacteos", "Pieza de 400 g"),
  product("yogur", "Yogur natural", "lacteos", "Sin azúcar, 1 kg"),
  product("mantequilla", "Mantequilla", "lacteos", "Con sal, 200 g"),
  product("pollo", "Muslos de pollo", "carnes", "Bandeja de 1 kg"),
  product("arroz", "Arroz blanco", "despensa", "Grano largo, 1 kg"),
  product("frijoles", "Frijoles negros", "despensa", "Bolsa de 900 g", 2),
  product("pasta", "Espagueti", "despensa", "Paquete de 500 g", 2),
  product("aceite", "Aceite de girasol", "despensa", "Botella de 900 ml"),
  product("cafe", "Café molido", "despensa", "Tostado medio, 500 g"),
  product("galletas", "Galletas con chispas", "despensa", "Para las loncheras", 2),
  product("tortillas", "Tortillas de maíz", "panaderia", "Paquete de 30"),
  product("pan", "Pan de caja", "panaderia", "Integral"),
  product("jugo", "Jugo de naranja", "bebidas", "Sin azúcar, 1 litro"),
  product("agua", "Agua purificada", "bebidas", "Garrafón de 20 litros"),
  product("lavaplatos", "Jabón para platos", "limpieza", "Botella de 750 ml"),
  product("papel", "Papel higiénico", "limpieza", "Paquete de 12 rollos"),
  product("detergente", "Detergente líquido", "limpieza", "Para ropa de color, 3 litros"),
  product("champu", "Champú", "cuidado", "El de Sofía, cabello rizado"),
  product("pasta-dental", "Pasta dental", "cuidado", "Con flúor", 2),
  product("curitas", "Curitas", "cuidado", "Caja de 30"),
  product("croquetas", "Croquetas para perro", "mascotas", "Bolsa de 4 kg, para Canela"),
];

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

/** "leche:2*" is two of p-leche, already purchased. */
const items = (listId: string, text: string) =>
  text.split(" ").map((part) => {
    const [, id, quantity, mark] = /^([a-z-]+):(\d+)(\*?)$/.exec(part)!;
    return { id: `${listId}-${id}`, productId: `p-${id}`, quantity: Number(quantity), purchased: mark === "*" };
  });

export const sampleLists = (now: number): ShoppingList[] => [
  {
    id: "l-semana",
    name: "Súper de la semana",
    createdAt: now - 2 * DAY,
    archived: false,
    items: items(
      "l-semana",
      "tomate:6* aguacate:3* leche:2* huevos:1 queso:1 frijoles:2 cafe:1 tortillas:1* jugo:1 lavaplatos:1 papel:1",
    ),
  },
  {
    id: "l-cumple",
    name: "Cumpleaños de Tomás",
    createdAt: now - DAY,
    archived: false,
    items: items("l-cumple", "galletas:4 jugo:3 mantequilla:2 huevos:1 limon:1"),
  },
  {
    id: "l-farmacia",
    name: "Farmacia",
    createdAt: now - 5 * DAY,
    archived: false,
    items: items("l-farmacia", "curitas:1* pasta-dental:2* champu:1*"),
  },
];

export const sampleActivity = (now: number): Activity[] => [
  { id: "a1", kind: "item-added", who: "Andrés", subject: "Café molido", at: now - 25 * 60_000 },
  { id: "a2", kind: "list-created", who: "Sofía", subject: "Cumpleaños de Tomás", at: now - DAY },
  { id: "a3", kind: "list-completed", who: "Mariana", subject: "Farmacia", at: now - 3 * DAY },
  { id: "a4", kind: "product-added", who: "Andrés", subject: "Croquetas para perro", at: now - 4 * DAY },
];

export function householdSample(now: number): Omit<Snapshot, "user"> {
  return {
    household: sampleHousehold,
    categories: sampleCategories,
    products: sampleProducts,
    lists: sampleLists(now),
    activity: sampleActivity(now),
  };
}

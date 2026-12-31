// Presentation only: pictures and symbols chosen from ids and names, never stored with the data.
import type { Category, Product } from "@/features/homestock/domain/types";

import type { IconName } from "./Icon";

const pictures: Record<string, number> = {
  "p-tomate": require("../../assets/art/tomate.png"),
  "p-aguacate": require("../../assets/art/aguacate.png"),
  "p-platano": require("../../assets/art/platano.png"),
  "p-limon": require("../../assets/art/limon.png"),
  "p-leche": require("../../assets/art/leche.png"),
  "p-huevos": require("../../assets/art/huevos.png"),
  "p-queso": require("../../assets/art/queso.png"),
  "p-yogur": require("../../assets/art/yogur.png"),
  "p-mantequilla": require("../../assets/art/mantequilla.png"),
  "p-pollo": require("../../assets/art/pollo.png"),
  "p-arroz": require("../../assets/art/arroz.png"),
  "p-frijoles": require("../../assets/art/frijoles.png"),
  "p-pasta": require("../../assets/art/pasta.png"),
  "p-aceite": require("../../assets/art/aceite.png"),
  "p-cafe": require("../../assets/art/cafe.png"),
  "p-galletas": require("../../assets/art/galletas.png"),
  "p-tortillas": require("../../assets/art/tortillas.png"),
  "p-pan": require("../../assets/art/pan.png"),
  "p-jugo": require("../../assets/art/jugo.png"),
  "p-agua": require("../../assets/art/agua.png"),
  "p-lavaplatos": require("../../assets/art/lavaplatos.png"),
  "p-papel": require("../../assets/art/papel.png"),
  "p-detergente": require("../../assets/art/detergente.png"),
  "p-champu": require("../../assets/art/champu.png"),
  "p-pasta-dental": require("../../assets/art/pasta-dental.png"),
  "p-curitas": require("../../assets/art/curitas.png"),
  "p-croquetas": require("../../assets/art/croquetas.png"),
};

export const art = {
  welcome: require("../../assets/art/bienvenida.png") as number,
  emptyBasket: require("../../assets/art/canasta-vacia.png") as number,
  jars: require("../../assets/art/frascos.png") as number,
  key: require("../../assets/art/llave.png") as number,
  fullBasket: require("../../assets/art/canasta-llena.png") as number,
};

export const productPicture = (product: Pick<Product, "id">): number | undefined => pictures[product.id];

const icons: Record<string, IconName> = {
  "c-frutas": "carrot",
  "c-lacteos": "egg",
  "c-carnes": "meat",
  "c-despensa": "pantry",
  "c-panaderia": "bakery",
  "c-bebidas": "drink",
  "c-limpieza": "cleaning",
  "c-cuidado": "care",
  "c-mascotas": "pet",
};

export const categoryIcon = (id: Category["id"]): IconName => icons[id] ?? "tag";

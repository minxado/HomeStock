import type { Href } from "expo-router";
import type { AndroidSymbol, SFSymbol } from "expo-symbols";

type Tab = {
  name: string;
  title: string;
  href: Href & string;
  icon: "home" | "catalog" | "lists";
  sf: { default: SFSymbol; selected: SFSymbol };
  md: AndroidSymbol;
  /** Paths of the screens that belong to this section, so desktop navigation keeps it marked. */
  owns: string[];
};

/** The main navigation, shared by the phone tabs, the web bottom bar and the desktop side navigation. */
export const tabs: Tab[] = [
  { name: "inicio", title: "Inicio", href: "/inicio", icon: "home", sf: { default: "house", selected: "house.fill" }, md: "home", owns: [] },
  {
    name: "catalogo",
    title: "Catálogo",
    href: "/catalogo",
    icon: "catalog",
    sf: { default: "square.grid.2x2", selected: "square.grid.2x2.fill" },
    md: "grid_view",
    owns: ["/producto", "/categorias"],
  },
  { name: "listas", title: "Listas", href: "/listas", icon: "lists", sf: { default: "checklist", selected: "checklist" }, md: "checklist", owns: ["/lista"] },
];

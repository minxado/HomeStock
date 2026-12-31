import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";

import type { Category } from "@/features/homestock/domain/types";
import { cn } from "@/lib/utils";

import { FieldMessage } from "./Field";
import { Icon } from "./Icon";
import { Row } from "./Row";
import { Sheet } from "./Sheet";
import { T } from "./Text";
import { categoryIcon } from "./visuals";

type FilterProps = {
  categories: Category[];
  /** Null shows every category. */
  value: string | null;
  onChange: (id: string | null) => void;
};

/** One line that scrolls sideways, for phones. */
export function CategoryChips({ categories, value, onChange }: FilterProps) {
  const options = [{ id: null, name: "Todos" }, ...categories];
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      accessibilityLabel="Filtrar por categoría"
      style={{ flexGrow: 0, marginHorizontal: -20 }}
      contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
    >
      {options.map((option) => {
        const selected = option.id === value;
        return (
          <Pressable
            key={option.id ?? "all"}
            accessibilityRole="radio"
            aria-checked={selected}
            onPress={() => onChange(option.id)}
            className={cn("min-h-[44px] justify-center rounded-full bg-secondary px-inset", selected && "bg-primary")}
          >
            <T variant="label" className={selected ? "text-primary-foreground" : undefined}>
              {option.name}
            </T>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

/** The same filter as a column beside the products, for desktop windows. */
export function CategoryRail({ categories, value, onChange, counts }: FilterProps & { counts: Map<string | null, number> }) {
  const options = [{ id: null, name: "Todos los productos" }, ...categories];
  return (
    <View className="gap-inline" accessibilityLabel="Filtrar por categoría">
      {options.map((option) => {
        const selected = option.id === value;
        const color = selected ? "primaryForeground" : "mutedForeground";
        return (
          <Pressable
            key={option.id ?? "all"}
            accessibilityRole="radio"
            aria-checked={selected}
            onPress={() => onChange(option.id)}
            className={cn(
              "min-h-[44px] flex-row items-center gap-item rounded-control px-item active:bg-secondary",
              selected && "bg-primary active:bg-primary",
            )}
          >
            <Icon name={option.id ? categoryIcon(option.id) : "catalog"} size={20} color={color} />
            <T variant={selected ? "strong" : "body"} className={cn("flex-1", selected && "text-primary-foreground")}>
              {option.name}
            </T>
            <T variant="small" className={selected ? "text-primary-foreground" : undefined}>
              {counts.get(option.id) ?? 0}
            </T>
          </Pressable>
        );
      })}
    </View>
  );
}

type FieldProps = {
  categories: Category[];
  value: string | null;
  onChange: (id: string) => void;
  error?: string | null;
  onManage: () => void;
};

/** Picks the category of a product. */
export function CategoryField({ categories, value, onChange, error, onManage }: FieldProps) {
  const [open, setOpen] = useState(false);
  const selected = categories.find((category) => category.id === value);
  return (
    <View className="gap-[6px]">
      <T variant="label">Categoría</T>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Categoría: ${selected?.name ?? "sin elegir"}`}
        onPress={() => setOpen(true)}
        className={cn(
          "min-h-[52px] flex-row items-center gap-stack rounded-control border-[1.5px] border-field bg-input px-[14px] active:bg-secondary",
          error && "border-destructive bg-destructive/10",
        )}
      >
        {selected ? <Icon name={categoryIcon(selected.id)} size={20} color="primary" /> : null}
        <T className={cn("flex-1", !selected && "text-muted-foreground")}>{selected?.name ?? "Elige una categoría"}</T>
        <Icon name={error ? "error" : "down"} color={error ? "destructive" : "mutedForeground"} />
      </Pressable>
      <FieldMessage error={error} />
      <Sheet open={open} onClose={() => setOpen(false)} title="Elige una categoría">
        <View className="-mx-inset">
          {categories.map((category) => (
            <Row
              key={category.id}
              icon={categoryIcon(category.id)}
              title={category.name}
              selected={category.id === value}
              onPress={() => {
                onChange(category.id);
                setOpen(false);
              }}
            />
          ))}
          <Row
            icon="edit"
            title="Administrar categorías"
            detail="Crea una nueva o cambia un nombre"
            onPress={() => {
              setOpen(false);
              onManage();
            }}
          />
        </View>
      </Sheet>
    </View>
  );
}

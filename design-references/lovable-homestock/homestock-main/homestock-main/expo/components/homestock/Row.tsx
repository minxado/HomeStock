import { Children, type ReactNode } from "react";
import { Pressable, View } from "react-native";

import { cn } from "@/lib/utils";

import { Icon, type IconName } from "./Icon";
import { T } from "./Text";

type RowProps = {
  title: string;
  detail?: string;
  icon?: IconName;
  leading?: ReactNode;
  trailing?: ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  danger?: boolean;
  /** For rows that are one option of several. */
  selected?: boolean;
};

export function Row({ title, detail, icon, leading, trailing, onPress, disabled, danger, selected }: RowProps) {
  const color = danger ? "destructive" : "primary";
  return (
    <Pressable
      accessibilityRole={onPress ? (selected === undefined ? "button" : "radio") : undefined}
      aria-disabled={disabled}
      aria-checked={selected}
      disabled={!onPress || disabled}
      onPress={onPress}
      className={cn("min-h-[56px] flex-row items-center gap-item px-inset py-[10px]", onPress && "active:bg-secondary")}
    >
      {leading ?? (icon ? <Icon name={icon} color={disabled ? "mutedForeground" : color} /> : null)}
      <View className="flex-1">
        <T variant="strong" className={cn(danger && "text-destructive", disabled && "text-muted-foreground")}>
          {title}
        </T>
        {detail ? <T variant="small">{detail}</T> : null}
      </View>
      {trailing}
      {selected ? <Icon name="check" color="primary" /> : null}
      {onPress && !disabled && !trailing && selected === undefined && !danger ? <Icon name="next" size={20} color="mutedForeground" /> : null}
    </Pressable>
  );
}

/** Rows that belong together, on one surface with hairlines between them. */
export function RowGroup({ title, children }: { title?: string; children: ReactNode }) {
  const rows = Children.toArray(children);
  return (
    <View className="gap-item">
      {title ? <T variant="heading">{title}</T> : null}
      <View className="overflow-hidden rounded-card bg-card" style={{ boxShadow: "0px 1px 3px rgba(12, 42, 115, 0.08)" }}>
        {rows.map((row, i) => (
          <View key={i}>
            {i > 0 ? <View className="ml-inset h-hairline bg-border" /> : null}
            {row}
          </View>
        ))}
      </View>
    </View>
  );
}

export function Avatar({ name, size = 40 }: { name: string; size?: number }) {
  return (
    <View className="items-center justify-center rounded-full bg-secondary" style={{ width: size, height: size }} aria-hidden>
      <T variant="label" className="text-primary">
        {name.trim().charAt(0).toUpperCase()}
      </T>
    </View>
  );
}

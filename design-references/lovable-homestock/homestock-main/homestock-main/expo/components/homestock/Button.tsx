import { ActivityIndicator, Pressable, type PressableProps, View } from "react-native";

import { type ThemeColors, useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

import { Icon, type IconName } from "./Icon";
import { T } from "./Text";

const variants: Record<string, { box: string; text: string; icon: keyof ThemeColors }> = {
  primary: { box: "bg-primary active:opacity-85", text: "text-primary-foreground", icon: "primaryForeground" },
  secondary: { box: "bg-secondary active:opacity-75", text: "text-foreground", icon: "foreground" },
  quiet: { box: "active:bg-secondary", text: "text-primary", icon: "primary" },
  danger: { box: "bg-destructive active:opacity-85", text: "text-destructive-foreground", icon: "destructiveForeground" },
  /** On the blue enamel. */
  plate: { box: "bg-plate active:opacity-85", text: "text-enamel", icon: "enamel" },
  enamel: { box: "active:bg-enamel-deep", text: "text-enamel-foreground", icon: "enamelForeground" },
};

type ButtonProps = Omit<PressableProps, "children"> & {
  children: string;
  variant?: "primary" | "secondary" | "quiet" | "danger" | "plate" | "enamel";
  icon?: IconName;
  busy?: boolean;
};

export function Button({ children, variant = "primary", icon, busy = false, disabled, className, ...props }: ButtonProps) {
  const colors = useThemeColors();
  const look = variants[variant];
  const off = Boolean(disabled) || busy;
  return (
    <Pressable
      accessibilityRole="button"
      aria-disabled={off}
      aria-busy={busy}
      disabled={off}
      className={cn(
        "min-h-[52px] flex-row items-center justify-center gap-stack rounded-control px-margin py-[12px]",
        look.box,
        off && "opacity-50",
        className,
      )}
      {...props}
    >
      {busy ? (
        <ActivityIndicator color={colors[look.icon]} />
      ) : icon ? (
        <Icon name={icon} size={20} color={look.icon} />
      ) : null}
      <T variant="strong" className={cn("text-center", look.text)}>
        {children}
      </T>
    </Pressable>
  );
}

type IconButtonProps = Omit<PressableProps, "children"> & {
  icon: IconName;
  label: string;
  filled?: boolean;
  color?: keyof ThemeColors;
};

export function IconButton({ icon, label, filled = false, color = "foreground", className, ...props }: IconButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      className={cn(
        "h-[44px] w-[44px] items-center justify-center rounded-full active:bg-secondary",
        filled && "bg-secondary active:opacity-75",
        props.disabled && "opacity-40",
        className,
      )}
      {...props}
    >
      <Icon name={icon} color={color} />
    </Pressable>
  );
}

/** The one action a screen offers most, floating within the thumb's reach. */
export function FloatingAction({ label, onPress, bottom }: { label: string; onPress: () => void; bottom: number }) {
  return (
    <View pointerEvents="box-none" style={{ position: "absolute", right: 20, bottom }}>
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        style={{ boxShadow: "0px 6px 18px rgba(12, 42, 115, 0.28)" }}
        className="min-h-[56px] flex-row items-center gap-stack rounded-full bg-primary pl-inset pr-margin active:opacity-90"
      >
        <Icon name="add" color="primaryForeground" />
        <T variant="strong" className="text-primary-foreground">
          {label}
        </T>
      </Pressable>
    </View>
  );
}

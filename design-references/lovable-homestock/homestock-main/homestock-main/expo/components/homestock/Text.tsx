import { Text as RNText, type TextProps } from "react-native";

import { cn } from "@/lib/utils";

const styles = {
  display: "font-display text-[34px] leading-[40px] tracking-[-0.5px] text-foreground",
  title: "font-display text-[26px] leading-[32px] tracking-[-0.3px] text-foreground",
  heading: "font-heading text-[19px] leading-[25px] text-foreground",
  body: "font-body text-[16px] leading-[23px] text-foreground",
  strong: "font-strong text-[16px] leading-[22px] text-foreground",
  small: "font-body text-[14px] leading-[20px] text-muted-foreground",
  label: "font-strong text-[14px] leading-[20px] text-foreground",
} as const;

export type TextVariant = keyof typeof styles;

/** The app's type scale. `display`, `title` and `heading` are announced as headings. */
export function T({ variant = "body", className, ...props }: TextProps & { variant?: TextVariant }) {
  const heading = variant === "display" || variant === "title" || variant === "heading";
  return <RNText accessibilityRole={heading ? "header" : undefined} className={cn(styles[variant], className)} {...props} />;
}

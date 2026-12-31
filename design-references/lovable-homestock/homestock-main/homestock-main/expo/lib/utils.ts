import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// The radius and spacing tokens from tailwind.config.ts, so a caller's rounded-* or px-* class replaces a part's own.
const twMerge = extendTailwindMerge({ extend: { theme: { borderRadius: ["control", "card", "hero"],
      spacing: ["inline", "stack", "item", "inset", "margin", "group", "pause", "hero"],
     } } });

// NativeWind applies conflicting utilities in stylesheet order, not className order.
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import styles from "./ShortcutButton.module.css";

// Figma node 4723:1667 "Shortcut Button". Figma's "Background Type" variant
// is exposed here as `surface` — a semantic context describing what the
// button visually sits on, rather than a literal background color — so a
// new context can be added later as just another `[data-surface="…"]`
// block in ShortcutButton.module.css, with no change to this file.
export type ShortcutButtonSurface = "background" | "surface1" | "ghost";
export type ShortcutButtonSize = "default" | "small";

export interface ShortcutButtonProps
  extends Omit<React.ComponentPropsWithoutRef<"button">, "children"> {
  /** Icon rendered at the start of the button (Figma's icon instance-swap slot). */
  icon: React.ReactNode;
  /** Keycap labels rendered after the icon, e.g. ["shift", "A"]. */
  keys?: string[];
  /** What the button visually sits on. */
  surface?: ShortcutButtonSurface;
  size?: ShortcutButtonSize;
  /** Render as the child element instead of a <button> (e.g. wrap a react-router Link). */
  asChild?: boolean;
}

export default function ShortcutButton({
  icon,
  keys = [],
  surface = "background",
  size = "default",
  asChild = false,
  className,
  type,
  ...props
}: ShortcutButtonProps) {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      type={asChild ? undefined : type ?? "button"}
      data-surface={surface}
      data-size={size}
      className={className ? `${styles.button} ${className}` : styles.button}
      {...props}
    >
      <span className={styles.icon}>{icon}</span>
      {keys.length > 0 && (
        <span className={styles.keys}>
          {keys.map((key, i) => (
            <span key={i} className={styles.key}>
              {key}
            </span>
          ))}
        </span>
      )}
    </Comp>
  );
}

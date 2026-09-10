import * as React from "react";
import styles from "./ToggleIconButton.module.css";
import icons from "@/assets/icons/icons.json";

export type ToggleIconButtonSize = "small" | "medium";

export interface ToggleIconButtonProps
  extends Omit<React.ComponentPropsWithoutRef<"button">, "children"> {
  size?: ToggleIconButtonSize;
  /** Persistent "on" state (Figma's Active variant) — separate from real hover. */
  active?: boolean;
}

export default function ToggleIconButton({
  size = "small",
  active = false,
  className,
  type,
  ...props
}: ToggleIconButtonProps) {
  return (
    <button
      type={type ?? "button"}
      data-size={size}
      data-active={active}
      className={className ? `${styles.button} ${className}` : styles.button}
      {...props}
    >
      {/* icons.json stores this path with a stray 0-0-24-24 viewBox left over
          from another icon's export, but the path's own coordinates (~1-7)
          are authored for an 8x8 box — re-declared here to render correctly. */}
      <svg className={styles.icon} viewBox="0 0 8 8" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
        <path d={icons.navigation.toggle.paths[0].d} />
      </svg>
    </button>
  );
}

import { children, createEffect, ParentProps } from "solid-js";

import styles from "./Snackbar.module.css";
import { JSX } from "@solidjs/web/jsx-runtime";

export default function Snackbar(
  props: ParentProps<{
    open: boolean;
    autoHideDuration?: number;
    onClose: () => void;
    message?: string;
    action?: JSX.Element;
  }>,
) {
  let ref!: HTMLDivElement;
  let timeout: NodeJS.Timeout | undefined;

  createEffect(
    () => [props.open, props.autoHideDuration],
    ([open, autoHideDuration]) => {
      if (timeout) {
        clearTimeout(timeout);
        timeout = undefined;
      }

      if (open) {
        timeout = setTimeout(() => {
          ref.hidePopover();
          props.onClose();
        }, autoHideDuration || 10000);
        ref.showPopover();
      } else {
        ref.hidePopover();
      }
    },
  );

  return (
    <div ref={ref} popover="manual" class={["snackbar", styles.container]}>
      {props.message || children(() => props.children)}
      {props.action}
    </div>
  );
}

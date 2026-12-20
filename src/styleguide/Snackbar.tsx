import { children, createEffect, ParentComponent } from "solid-js";

import styles from "./Snackbar.module.css";
import IconButton from "./IconButton";
import { JSX } from "@solidjs/web/jsx-runtime";
import CloseIcon from "./CloseIcon";

const Snackbar: ParentComponent<{
  open: boolean;
  autoHideDuration?: number;
  onClose: () => void;
  message?: string;
  action?: JSX.Element;
}> = (props) => {
  createEffect(
    () => [props.open, props.autoHideDuration],
    ([open, autoHideDuration]) => {
      if (open) {
        setTimeout(() => {
          props.onClose();
        }, autoHideDuration || 10000);
      }
    },
  );

  return (
    <div
      class={[
        styles.snackbar,
        {
          [styles.open]: props.open,
        },
      ]}
    >
      {props.message || children(() => props.children)}
      {props.action}
      <IconButton size="small" onClick={() => props.onClose()}>
        <CloseIcon />
      </IconButton>
    </div>
  );
};

export default Snackbar;

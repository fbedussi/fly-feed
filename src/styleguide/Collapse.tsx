import { ParentProps } from "solid-js";
import styles from "./Collapse.module.css";

export default function Collapse(props: ParentProps<{ in: boolean }>) {
  return <div class={[styles.collapse, { [styles.open]: props.in }]}>{props.children}</div>;
}

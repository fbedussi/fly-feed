import { ParentProps } from "solid-js";

export default function IconButton(
  props: ParentProps<{
    size?: "small" | "medium" | "large";
    color?: "primary";
    onClick?: (e: MouseEvent) => void;
    class?: string;
    command?: "show-modal" | "close";
    commandfor?: string;
  }>,
) {
  return (
    <button
      command={props.command}
      commandfor={props.commandfor}
      class={["icon-btn", props.class]}
      onClick={(e) => props.onClick?.(e)}
    >
      {props.children}
    </button>
  );
}

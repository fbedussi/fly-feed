import { JSX } from "@solidjs/web/jsx-runtime";
import { ParentProps } from "solid-js";

export default function IconButton(
  props: ParentProps<{
    color?: "primary";
    onClick?: (e: MouseEvent) => void;
    class?: string;
    command?: "show-modal" | "close";
    commandfor?: string;
    popoverTarget?: string;
    popoverTargetAction?: JSX.ButtonHTMLAttributes<HTMLButtonElement>["popovertargetaction"];
  }>,
) {
  return (
    <button
      command={props.command}
      commandfor={props.commandfor}
      class={["icon-btn", props.class]}
      onClick={(e) => props.onClick?.(e)}
      popovertarget={props.popoverTarget}
      popovertargetaction={props.popoverTargetAction}
    >
      {props.children}
    </button>
  );
}

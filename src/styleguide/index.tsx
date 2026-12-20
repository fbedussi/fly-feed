import { ParentProps, Show } from "solid-js";
import IconButton from "./IconButton";
import Snackbar from "./Snackbar";
import { JSX } from "@solidjs/web/jsx-runtime";

function MenuIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" data-testid="MenuIcon" class="icon">
      <path d="M0 0h24v24H0z" fill="none" />
      <path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z" />
    </svg>
  );
}

function AppBar(props: ParentProps<{ class?: JSX.ElementAttributes<HTMLDivElement>["class"] }>) {
  return <div class={["top-app-bar", props.class]}>{props.children}</div>;
}

function Button(
  props: ParentProps<{
    class?: string;
    type?: HTMLButtonElement["type"];
    onClick?: (
      e: MouseEvent & {
        currentTarget: HTMLButtonElement;
        target: Element;
      },
    ) => void;
  }>,
) {
  return (
    <button
      onClick={(e) => props.onClick?.(e)}
      type={props.type ?? "button"}
      class={["btn", props.class]}
    >
      {props.children}
    </button>
  );
}

function Toolbar() {
  return <div></div>;
}

function Typography(props: ParentProps<{ class?: string; color?: string }>) {
  return <div class={props.class}>{props.children}</div>;
}

function AutorenewIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" data-testid="AutorenewIcon" class="icon">
      <path d="M0 0h24v24H0z" fill="none" />
      <path d="M12 6v3l4-4-4-4v3c-4.42 0-8 3.58-8 8 0 1.57.46 3.03 1.24 4.26L6.7 14.8c-.45-.83-.7-1.79-.7-2.8 0-3.31 2.69-6 6-6zm6.76 1.74L17.3 9.2c.44.84.7 1.79.7 2.8 0 3.31-2.69 6-6 6v-3l-4 4 4 4v-3c4.42 0 8-3.58 8-8 0-1.57-.46-3.03-1.24-4.26z" />
    </svg>
  );
}

function Drawer(props: ParentProps<{ open: boolean }>) {
  return <div>{props.children}</div>;
}

function CloseIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" data-testid="ClearIcon" class="icon">
      <path d="M0 0h24v24H0z" fill="none" />
      <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
    </svg>
  );
}

function SettingsIcon() {
  return <div>SettingsIcon</div>;
}

function AddIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" data-testid="AddIcon" class="icon">
      <path d="M0 0h24v24H0z" fill="none" />
      <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
    </svg>
  );
}

function TextField(props: {
  onChange?: (
    e: Event & {
      currentTarget: HTMLInputElement;
      target: HTMLInputElement;
    },
  ) => void;
  value?: string;
  label: string;
  type?: HTMLInputElement["type"];
  class?: string;
  inputRef?: JSX.Ref<HTMLInputElement>;
  onFocus?: () => void;
}) {
  return (
    <label class={props.class}>
      <div>{props.label}</div>
      <input
        ref={props.inputRef}
        type={props.type ?? "text"}
        value={props.value}
        onChange={(e) => props.onChange && props.onChange(e)}
        onFocus={() => props.onFocus?.()}
      />
    </label>
  );
}

function CircularProgress() {
  return <div role="progressbar" />;
}

function Fab(
  props: ParentProps<{ color?: "primary" | "secondary"; disabled?: boolean; onClick?: () => void }>,
) {
  return (
    <button class="fab" disabled={props.disabled} onClick={() => props.onClick?.()}>
      {props.children}
    </button>
  );
}

function AccountCircleIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" data-testid="AccountCircleIcon" class="icon">
      <path d="M0 0h24v24H0z" fill="none" />
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z" />
    </svg>
  );
}

function Modal(props: ParentProps<{ open: boolean }>) {
  return <dialog open={props.open}>{props.children}</dialog>;
}

function FileDownloadIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" data-testid="FileDownloadIcon" class="icon">
      <path d="M0 0h24v24H0z" fill="none" />
      <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z" />
    </svg>
  );
}

function FileUploadIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" data-testid="FileUploadIcon" class="icon">
      <path d="M0 0h24v24H0z" fill="none" />
      <path d="M9 16h6v-6h4l-7-7-7 7h4zm-4 2h14v2H5z" />
    </svg>
  );
}

function Input() {
  return <div></div>;
}

function Divider() {
  return <br />;
}

function Badge(props: ParentProps<{ badgeContent?: string | number }>) {
  return (
    <div class="badge-wrapper">
      <Show when={props.badgeContent}>
        {(badgeContent) => <div class="badge">{badgeContent()}</div>}
      </Show>
      {props.children}
    </div>
  );
}

function ExpandMoreIcon() {
  return <div>ExpandMoreIcon</div>;
}

function ExpandLessIcon() {
  return <div>ExpandLessIcon</div>;
}

function FolderIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" data-testid="FolderIcon" class="icon">
      <path d="M0 0h24v24H0z" fill="none" />
      <path d="M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z" />
    </svg>
  );
}

function FolderOpenIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" data-testid="FolderOpenIcon" class="icon">
      <path d="M0 0h24v24H0z" fill="none" />
      <path d="M20 6h-8l-2-2H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm0 12H4V8h16v10z" />
    </svg>
  );
}

function EditIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" data-testid="EditIcon" class="icon">
      <path d="M0 0h24v24H0z" fill="none" />
      <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
    </svg>
  );
}

function DeleteIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" data-testid="DeleteIcon" class="icon">
      <path d="M0 0h24v24H0z" fill="none" />
      <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" />
    </svg>
  );
}

function Card(props: ParentProps<{ class?: string }>) {
  return <div class={["card", props.class]}>{props.children}</div>;
}

function CardContent(props: ParentProps<{ class?: string }>) {
  return <div class={props.class}>{props.children}</div>;
}

function CardActions() {
  return <div></div>;
}

function Link(
  props: ParentProps<{
    class?: string;
    target: HTMLAnchorElement["target"];
    href: HTMLAnchorElement["href"];
  }>,
) {
  return (
    <a target={props.target} href={props.href} class={props.class}>
      {props.children}
    </a>
  );
}

function SaveIcon() {
  return <div>SaveIcon</div>;
}

function Chip(
  props: ParentProps<{
    class?: JSX.ElementAttributes<HTMLDivElement>["class"];
    label?: string;
    color: "primary" | "secondary";
    onDelete: () => void;
  }>,
) {
  return (
    <button
      class={["chip", props.class, { secondary: props.color === "secondary" }]}
      onClick={() => props.onDelete()}
    >
      {props.label} <ClearIcon />
    </button>
  );
}

function ClearIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" class="icon" data-testid="CancelIcon">
      <path d="M12 2C6.47 2 2 6.47 2 12s4.47 10 10 10 10-4.47 10-10S17.53 2 12 2zm5 13.59L15.59 17 12 13.41 8.41 17 7 15.59 10.59 12 7 8.41 8.41 7 12 10.59 15.59 7 17 8.41 13.41 12 17 15.59z" />
    </svg>
  );
}

function LinearProgress() {
  return <progress />;
}

function FormGroup() {
  return <div></div>;
}

function FormControlLabel() {
  return <div></div>;
}
function Checkbox(
  props: ParentProps<{
    checked?: boolean;
    onChange?: (
      e: Event & {
        currentTarget: HTMLInputElement;
        target: HTMLInputElement;
      },
    ) => void;
    name?: string
  }>,
) {
  return (
    <label>
      <input
        type="checkbox"
        name={props.name}
        checked={props.checked}
        onChange={e => props.onChange?.(e)}
      />
      {props.children}
    </label>
  );
}

function UpdateDisabledIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" data-testid="UpdateDisabledIcon" class="icon">
      <path d="M8.67,5.84L7.22,4.39C8.6,3.51,10.24,3,12,3c2.74,0,5.19,1.23,6.84,3.16L21,4v6h-6l2.41-2.41C16.12,6.02,14.18,5,12,5 C10.8,5,9.66,5.31,8.67,5.84z M13,7h-2v1.17l2,2V7z M19.78,22.61l-3-3C15.39,20.48,13.76,21,12,21c-4.97,0-9-4.03-9-9 c0-1.76,0.51-3.4,1.39-4.78L1.39,4.22l1.41-1.41l18.38,18.38L19.78,22.61z M15.32,18.15L5.84,8.67C5.31,9.66,5,10.8,5,12 c0,3.86,3.14,7,7,7C13.2,19,14.34,18.69,15.32,18.15z M20.94,13h-2.02c-0.12,0.83-0.39,1.61-0.77,2.32l1.47,1.47 C20.32,15.67,20.79,14.38,20.94,13z" />
    </svg>
  );
}

function KeyboardArrowUpIcon() {
  return <div>KeyboardArrowUpIcon</div>;
}

function StarIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" data-testid="StarIcon" class="icon">
      <path d="M0 0h24v24H0z" fill="none" />
      <path d="M0 0h24v24H0z" fill="none" />
      <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
    </svg>
  );
}

function StarBorderIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" data-testid="StarBorderIcon" class="icon">
      <path d="M0 0h24v24H0z" fill="none" />
      <path d="M22 9.24l-7.19-.62L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27 18.18 21l-1.63-7.03L22 9.24zM12 15.4l-3.76 2.27 1-4.28-3.32-2.88 4.38-.38L12 6.1l1.71 4.04 4.38.38-3.32 2.88 1 4.28L12 15.4z" />
    </svg>
  );
}

function NewIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" data-testid="FiberNewIcon" class="icon">
      <g>
        <rect fill="none" height="24" width="24" x="0" />
      </g>
      <g>
        <g>
          <g>
            <path d="M20,4H4C2.89,4,2.01,4.89,2.01,6L2,18c0,1.11,0.89,2,2,2h16c1.11,0,2-0.89,2-2V6C22,4.89,21.11,4,20,4z M8.5,15H7.3 l-2.55-3.5V15H3.5V9h1.25l2.5,3.5V9H8.5V15z M13.5,10.26H11v1.12h2.5v1.26H11v1.11h2.5V15h-4V9h4V10.26z M20.5,14 c0,0.55-0.45,1-1,1h-4c-0.55,0-1-0.45-1-1V9h1.25v4.51h1.13V9.99h1.25v3.51h1.12V9h1.25V14z" />
          </g>
        </g>
      </g>
    </svg>
  );
}

function LinkIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" data-testid="LinkIcon" class="icon">
      <path d="M0 0h24v24H0z" fill="none" />
      <path d="M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z" />
    </svg>
  );
}

export {
  MenuIcon,
  AppBar,
  Button,
  IconButton,
  Toolbar,
  Typography,
  AutorenewIcon,
  Drawer,
  CloseIcon,
  SettingsIcon,
  AddIcon,
  TextField,
  CircularProgress,
  Fab,
  AccountCircleIcon,
  Modal,
  FileUploadIcon,
  FileDownloadIcon,
  Input,
  Divider,
  Badge,
  ExpandMoreIcon,
  ExpandLessIcon,
  FolderIcon,
  FolderOpenIcon,
  EditIcon,
  DeleteIcon,
  Card,
  CardContent,
  CardActions,
  Link,
  SaveIcon,
  Chip,
  ClearIcon,
  LinearProgress,
  FormGroup,
  FormControlLabel,
  Checkbox,
  UpdateDisabledIcon,
  KeyboardArrowUpIcon,
  Snackbar,
  StarIcon,
  StarBorderIcon,
  NewIcon,
  LinkIcon,
};

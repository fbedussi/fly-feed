import Logo from "./Logo";
import styles from "./Header.module.css";
import { AccountCircleIcon, AppBar, IconButton, MenuIcon } from "../styleguide";

export default function Header() {
  return (
    <AppBar class={styles.container}>
      <IconButton class={styles["menu-btn"]} command="show-modal" commandfor="left-drawer">
        <MenuIcon />
      </IconButton>
      <Logo />
      <IconButton commandfor="right-drawer" command="show-modal">
        <AccountCircleIcon />
      </IconButton>
    </AppBar>
  );
}

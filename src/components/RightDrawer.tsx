import { Button, CloseIcon, FileDownloadIcon, IconButton } from "../styleguide";
import LogoutModal from "./LogoutModal";
import styles from "./RightDrawer.module.css";
import ImportButton from "./ImportButton";

export default function RightDrawer() {
  return (
    <>
      <dialog id="right-drawer" closedby="any" class="drawer right">
        <div class={styles.rightDrawerInner}>
          <div class={styles.closeButtonWrapper}>
            <IconButton
              aria-label="menu"
              command="close"
              commandfor="right-drawer"
            >
              <CloseIcon />
            </IconButton>
          </div>
          <div class={styles.content}>
            <ImportButton />

            <Button class="outlined">
              <FileDownloadIcon />
              export
            </Button>

            {/*<TextField*/}
            {/*  label="Consecutive failures before disabling a site"*/}
            {/*  type="number"*/}
            {/*  fullWidth*/}
            {/*/>*/}

            <button class="btn text" command="show-modal" commandfor="logout-modal">
              Logout
            </button>
          </div>
        </div>
      </dialog>
      <LogoutModal />
    </>
  );
}

import { Component, createSignal } from "solid-js";

import { Button, CloseIcon, FileDownloadIcon, IconButton } from "../styleguide";
import LogoutModal from "./LogoutModal";
import styles from "./RightDrawer.module.css";
import ImportButton from "./ImportButton";

const RightDrawer: Component = () => {
  const [openLogoutModal, setOpenLogoutModal] = createSignal(false);

  return (
    <dialog id="right-drawer" closedby="any" class="drawer right">
      <LogoutModal open={openLogoutModal} handleClose={() => setOpenLogoutModal(false)} />

      <div class={styles.rightDrawerInner}>
        <div class={styles.closeButtonWrapper}>
          <IconButton
            size="large"
            // edge="start"
            aria-label="menu"
            // sx={{ mr: 2 }}
            command="close"
            commandfor="right-drawer"
          >
            <CloseIcon />
          </IconButton>
        </div>
        <div class={styles.content}>
          <ImportButton />

          <Button
            class="outlined"
          >
            <FileDownloadIcon />
            export
          </Button>

          {/*<TextField*/}
          {/*  label="Consecutive failures before disabling a site"*/}
          {/*  type="number"*/}
          {/*  fullWidth*/}
          {/*/>*/}

          <button class="btn text" onClick={() => setOpenLogoutModal(true)}>Logout</button>
        </div>
      </div>
    </dialog>
  );
};

export default RightDrawer;

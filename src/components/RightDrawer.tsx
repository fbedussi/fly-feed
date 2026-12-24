import { Button, CloseIcon, FileDownloadIcon, IconButton } from "../styleguide";
import LogoutModal from "./LogoutModal";
import styles from "./RightDrawer.module.css";
import ImportButton from "./ImportButton";
import { getSubscriptions, user } from "../state";
import { convertSubscriptionsToOpml } from "../libs/files";

export default function RightDrawer() {
  const handleExport = () => {
    const subscriptions = getSubscriptions();
    const currentUser = user();
    if (!subscriptions || !currentUser) {
      return alert("missing subscriptions or user");
    }

    const opml = convertSubscriptionsToOpml(subscriptions);
    const blob = new Blob([opml], { type: "text/x-opml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `subscriptions-${currentUser.username}.opml`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <dialog id="right-drawer" closedby="any" class="drawer right">
        <div class={styles.rightDrawerInner}>
          <div class={styles.closeButtonWrapper}>
            <IconButton aria-label="menu" command="close" commandfor="right-drawer">
              <CloseIcon />
            </IconButton>
          </div>
          <div class={styles.content}>
            <ImportButton />

            <Button class="outlined" onClick={handleExport}>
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

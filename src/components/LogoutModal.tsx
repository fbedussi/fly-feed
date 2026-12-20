import { logoutBe } from "../backend/login";
import { setUser } from "../state";
import { Button } from "../styleguide";
import styles from "./LogoutModal.module.css";

const logout = () =>
  logoutBe()
    .then(() => {
      setUser(null);
    })
    .catch((error) => {
      // notificationsActions.addNotification({
      //   type: 'error',
      //   messageLabelKey: error.message,
      //   id: error.message,
      // }),
      alert(error.message);
    });

export default function LogoutModal() {
  return (
    <dialog id="logout-modal" closedby="any">
      <div class={styles.container}>
        <div>Are you sure you want to logout?</div>
        <div class={styles.buttons}>
          <Button
            command="close"
            commandfor="logout-modal"
            onClick={logout}
            class="text"
          >
            Yes
          </Button>

          <Button command="close" commandfor="logout-modal" /* variant="contained" */>
            Cancel
          </Button>
        </div>
      </div>
    </dialog>
  );
}

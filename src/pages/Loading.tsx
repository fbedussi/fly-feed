import styles from "./Loading.module.css";
import { CircularProgress } from "../styleguide";

export default function LoadinPage() {
  return (
    <div class={styles.loadingPage}>
      <CircularProgress />
    </div>
  );
}

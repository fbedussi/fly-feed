import { Loading, onSettled } from "solid-js";
import Header from "../components/Heaader";
import LeftDrawer from "../components/LeftDrawer";
import Main from "../components/Main";
import UpdateButton from "../components/UpdateButton";

import styles from "./index.module.css";
import LoadinPage from "./Loading";
import RightDrawer from "../components/RightDrawer";
import EditSiteDrawer from "../components/EditSiteDrawer";
import EditCategoryDrawer from "../components/EditCategoryDrawer";
import { User } from "../model";
import { loadData } from "../primitives/db";

export default function Home(props: { user: User }) {
  onSettled(() => {
    const cleanupFn = loadData(props.user.id);

    return cleanupFn;
  });

  return (
    <Loading fallback={<LoadinPage />}>
      <EditSiteDrawer />
      <EditCategoryDrawer />

      <Header />
      <div class={styles.menuAndMain}>
        <LeftDrawer />

        <Main />
      </div>

      <RightDrawer />

      <UpdateButton />
    </Loading>
  );
}

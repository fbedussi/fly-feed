import { Component, createSignal, For, Show } from "solid-js";

import { leftDrawerEl, setCategoryToEdit, setLeftDrawerEl } from "../state";
import { AddIcon, CloseIcon, IconButton, TextField } from "../styleguide";
import Category from "./Category";
import styles from "./LeftDrawer.module.css";
import Site from "./Site";
import { useGetSitesFromSubscriptions } from "../primitives/useGetSitesFromSubscriptions";
import { useGetSubscriptions } from "../primitives/db";
import { onSwipe } from "../libs/swipe";

const LeftDrawer: Component = () => {
  const [searchTerm, setSearchTerm] = createSignal("");
  const subscriptionsQuery = useGetSubscriptions();

  const getSitesThatMatchSearchTerm = () =>
    useGetSitesFromSubscriptions(subscriptionsQuery()).filter(({ title }) =>
      title.toLowerCase().includes(searchTerm().toLowerCase()),
    );

  return (
    <dialog
      ref={setLeftDrawerEl}
      id="left-drawer"
      closedby="any"
      class={["drawer", "left", styles.leftDrawer]}
    >
      <div
        class={styles.leftDrawerInner}
        ref={onSwipe((direction) => {
          if (direction === "left") {
            leftDrawerEl()?.close();
          }
        })}
      >
        <div class={styles.closeButtonWrapper}>
          <IconButton
            size="large"
            aria-label="menu"
            command="close"
            commandfor="left-drawer"
          >
            <CloseIcon />
          </IconButton>
        </div>
        <div class={styles.content}>
          <TextField
            label="Search sites by name"
            type="search"
            value={searchTerm()}
            onChange={(e) => setSearchTerm(e.currentTarget.value)}
            class="full-width"
          />

          <div class={styles.subscriptions}>
            <Show when={!searchTerm()}>
              <div class={[styles.title, "h6", "gutter-bottom"]}>
                <span>Categories</span>
                <IconButton
                  onClick={() => {
                    const newCategory = {
                      id: crypto.randomUUID(),
                      name: "new category",
                      sites: [],
                    };

                    setCategoryToEdit(newCategory);
                  }}
                >
                  <AddIcon />
                </IconButton>
              </div>
              <ul>
                <For each={subscriptionsQuery()?.categories.filter(({ deleted }) => !deleted)}>
                  {(category) => <Category category={category} />}
                </For>
              </ul>
            </Show>

            <Show when={searchTerm()}>
              <ul>
                <For each={getSitesThatMatchSearchTerm()}>{(site) => <Site site={site} />}</For>
              </ul>
            </Show>
          </div>
        </div>
      </div>
    </dialog>
  );
};

export default LeftDrawer;

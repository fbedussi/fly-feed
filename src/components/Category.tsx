import { For, Show } from "solid-js";
import { CategoryDb, SiteDb } from "../model";
import {
  AddIcon,
  Badge,
  EditIcon,
  FolderIcon,
  FolderOpenIcon,
  IconButton,
  UpdateDisabledIcon,
} from "../styleguide";
import Collapse from "../styleguide/Collapse";
import Site from "./Site";
import { useSearchParams } from "@solidjs/router";

import styles from "./Category.module.css";
import { getArticles, getSubscriptions, setCategoryToEdit, setSiteToEdit } from "../state";
import { setSubscriptionsMutation } from "../primitives/db";

export default function Category(props: { category: CategoryDb & { draft?: boolean } }) {
  const [searchParams, setSearchParams] = useSearchParams();

  const isOpen = () => {
    const categoryIdOpened = searchParams.category;
    return categoryIdOpened === props.category.id;
  };

  const getNumberOfNewArticles = () =>
    getArticles().filter(({ isNew, categoryId }) => isNew && categoryId === props.category.id)
      .length;

  return (
    <li class={styles.container}>
      <button
        onClick={() => {
          if (searchParams.category === props.category.id) {
            setSearchParams({ ...searchParams, category: undefined }, { replace: true });
          } else {
            setSearchParams(
              { ...searchParams, category: props.category.id, site: undefined },
              { replace: true },
            );
          }
        }}
        onDragEnter={(e) => {
          e.preventDefault();
        }}
        onDragOver={(e) => {
          e.preventDefault();
        }}
        onDrop={(e) => {
          e.preventDefault();
          const dragData = JSON.parse(e.dataTransfer?.getData("text/plain") || "{}") as {
            categoryId: string;
            site: SiteDb;
          };

          const subscriptions = getSubscriptions();
          if (!subscriptions) {
            throw new Error("no subscriptions");
          }

          const updatedData = {
            ...subscriptions,
            categories: subscriptions.categories.map((category) => {
              if (category.id === dragData.categoryId) {
                return {
                  ...category,
                  sites: category.sites.filter((site) => site.id !== dragData.site.id),
                };
              } else if (category.id === props.category.id) {
                return {
                  ...category,
                  sites: category.sites.concat(dragData.site),
                };
              } else {
                return category;
              }
            }),
          };

          setSubscriptionsMutation(updatedData);
        }}
        class={[
          styles.categoryButton,
          { [styles.open]: isOpen(), [styles.muted]: props.category.muted },
        ]}
      >
        {isOpen() ? <FolderOpenIcon /> : <FolderIcon />}

        {props.category.muted && <UpdateDisabledIcon />}

        <Badge badgeContent={getNumberOfNewArticles()}>
          <div class="textEllipsis">{props.category.name}</div>
        </Badge>

        <div class={styles.buttons}>
          <Show when={isOpen()}>
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();

                const newSite = {
                  id: crypto.randomUUID(),
                  title: "new site",
                  xmlUrl: "",
                  htmlUrl: "",
                  starred: false,
                  errorTimestamps: [],
                  categoryId: props.category.id,
                };

                setSiteToEdit(newSite);
              }}
            >
              <AddIcon />
            </IconButton>
            <IconButton
              size="small"
              onClick={() => {
                setCategoryToEdit(props.category);
              }}
            >
              <EditIcon />
            </IconButton>
          </Show>
        </div>
      </button>

      <Collapse in={isOpen()}>
        <For each={props.category.sites.filter(({ deleted }) => !deleted)}>
          {(site) => <Site site={site} categoryId={props.category.id} />}
        </For>
      </Collapse>
    </li>
  );
}

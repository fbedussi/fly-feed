import { Component, For, Show } from "solid-js";
import { CategoryDb } from "../model";
import {
  AddIcon,
  Badge,
  EditIcon,
  FolderIcon,
  FolderOpenIcon,
  IconButton,
  LinearProgress,
  UpdateDisabledIcon,
} from "../styleguide";
import Collapse from "../styleguide/Collapse";
import Site from "./Site";
import { useSearchParams } from "@solidjs/router";

import styles from "./Category.module.css";
import { articles, setCategoryToEdit, setSiteToEdit } from "../state";
import {
  useGetSubscriptions,
  useSetSubscriptions,
  useSetSubscriptionsLoading,
} from "../primitives/db";
type Props = {
  category: CategoryDb & { draft?: boolean };
};

const Category: Component<Props> = (props) => {
  const [searchParams, setSearchParams] = useSearchParams();

  const isOpen = () => {
    const categoryIdOpened = searchParams.category;
    return categoryIdOpened === props.category.id;
  };

  const getNumberOfNewArticles = () =>
    articles().filter(({ isNew, categoryId }) => isNew && categoryId === props.category.id).length;

  const subscriptionsQuery = useGetSubscriptions();
  const mutation = useSetSubscriptions();
  const isLoading = useSetSubscriptionsLoading();

  return (
    <li class={styles.container}>
      {isLoading() ? (
        <div class={styles.progressContainer}>
          <LinearProgress />
        </div>
      ) : (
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
            const dragData = JSON.parse(e.dataTransfer?.getData("text/plain") || "{}");

            const subscriptions = subscriptionsQuery();
            if (!subscriptions) {
              throw new Error("no subscriptions");
            }

            const updatedData = {
              ...subscriptions,
              categories: subscriptions.categories.map((category) => {
                if (category.id === dragData?.categoryId) {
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

            mutation(updatedData);
          }}
          class={[styles.categoryButton, { [styles.open]: isOpen() }]}
          // sx={{
          //   opacity: props.category.muted ? 0.5 : 1,
          // }}
        >
          {isOpen() ? <FolderOpenIcon /> : <FolderIcon />}

          {props.category.muted && <UpdateDisabledIcon />}

          <Badge
            badgeContent={getNumberOfNewArticles()}
            // color="primary"
            // sx={{ maxWidth: isOpen() ? 'calc(100% - 10rem)' : 'calc(100% - 3rem)' }}
          >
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
      )}

      <Collapse in={isOpen()}>
        <For each={props.category.sites.filter(({ deleted }) => !deleted)}>
          {(site) => <Site site={site} categoryId={props.category.id} />}
        </For>
      </Collapse>
    </li>
  );
};

export default Category;

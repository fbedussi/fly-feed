import { createEffect, createSignal, onSettled } from "solid-js";

import {
  Button,
  Checkbox,
  CloseIcon,
  DeleteIcon,
  IconButton,
  Snackbar,
  TextField,
} from "../styleguide";
import styles from "./EditCategoryDrawer.module.css";
import { useGetSubscriptions, useSetSubscriptions } from "../primitives/db";
import { useSearchParams } from "@solidjs/router";
import { categoryToEdit, setCategoryToEdit } from "../state";
import { CategoryDb } from "../model";

export default function EditCategoryDrawer() {
  const [, setSearchParams] = useSearchParams();

  const subscriptionsQuery = useGetSubscriptions();
  const mutation = useSetSubscriptions();

  const [deletedCategory, setDeletedCategory] = createSignal<CategoryDb | null>(null);

  const updateCategory = () => {
    const cat = categoryToEdit();
    const subscriptions = subscriptionsQuery() ?? { categories: [] };
    if (!cat) {
      return;
    }

    const isNewCategory = !subscriptions.categories.some((category) => category.id === cat.id);

    const updatedCategories = isNewCategory
      ? [cat].concat(subscriptions.categories)
      : subscriptions.categories.map((category) => (category.id === cat.id ? cat : category));

    const updatedData = {
      ...subscriptions,
      categories: updatedCategories,
    };

    mutation(updatedData);

    setCategoryToEdit(null);
  };

  const deleteCategory = () => {
    const subscriptions = subscriptionsQuery();
    if (!subscriptions) {
      return;
    }

    const categoryId = categoryToEdit()?.id;
    mutation({
      ...subscriptions,
      categories: subscriptions.categories.map((category) =>
        category.id === categoryId
          ? {
              ...category,
              deleted: true,
            }
          : category,
      ),
    });

    setDeletedCategory(categoryToEdit());

    setCategoryToEdit(null);

    setSearchParams({ site: undefined }, { replace: true });
  };

  const undeleteCategory = () => {
    const subscriptions = subscriptionsQuery();
    if (subscriptions) {
      mutation({
        ...subscriptions,
        categories: subscriptions.categories.map((category) =>
          category.id === deletedCategory()?.id
            ? {
                ...category,
                deleted: false,
              }
            : category,
        ),
      });
    }
    setDeletedCategory(null);
  };

  let nameInputRef: HTMLInputElement;

  let drawerEl: HTMLDialogElement | undefined;

  createEffect(
    () => categoryToEdit(),
    (categoryToEdit) => {
      if (categoryToEdit) {
        drawerEl?.showModal();
      } else {
        drawerEl?.close();
      }
    },
  );

  onSettled(() => {
    drawerEl?.addEventListener("close", () => {
      setCategoryToEdit(null);
    });
  });

  return (
    <>
      <dialog id="edit-category-drawer" closedby="any" ref={drawerEl} class="drawer top">
        <div class={styles.topDrawerInner}>
          <div class={styles.closeButtonWrapper}>
            <IconButton
              size="large"
              aria-label="menu"
              command="close"
              commandfor="edit-category-drawer"
            >
              <CloseIcon />
            </IconButton>
          </div>

          <form
            class={styles.content}
            onSubmit={(e) => {
              e.preventDefault();
              updateCategory();
            }}
          >
            <TextField
              label="name"
              inputRef={(ref) => {
                nameInputRef = ref;
              }}
              onFocus={() => nameInputRef.select()}
              value={categoryToEdit()?.name || ""}
              onChange={(e) => {
                const cat = categoryToEdit();
                if (cat) {
                  setCategoryToEdit({ ...cat, name: e.currentTarget.value });
                }
              }}
            />

            <div class={styles.muteAndDelete}>
              <Checkbox
                checked={categoryToEdit()?.muted}
                onChange={() => {
                  const cat = categoryToEdit();
                  if (cat) {
                    setCategoryToEdit({ ...cat, muted: !categoryToEdit()?.muted });
                  }
                }}
              >
                Mute
              </Checkbox>
              <Button
                class="warning"
                onClick={(e) => {
                  e.stopPropagation();
                  deleteCategory();
                }}
              >
                <DeleteIcon /> delete
              </Button>
            </div>

            <div class={styles.buttons}>
              <Button class="text" onClick={() => setCategoryToEdit(null)}>
                cancel
              </Button>
              <Button class="contained" type="submit">
                save
              </Button>
            </div>
          </form>
        </div>
      </dialog>

      <Snackbar
        open={!!deletedCategory()}
        message={`Category ${deletedCategory()?.name} deleted`}
        onClose={() => {
          setDeletedCategory(null);
        }}
        action={
          <Button
            class="text"
            onClick={() => {
              undeleteCategory();
              setDeletedCategory(null);
            }}
          >
            undo
          </Button>
        }
      />
    </>
  );
}

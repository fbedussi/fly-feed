import { Component, createEffect, createSignal, onSettled } from "solid-js";

import { Button, CloseIcon, DeleteIcon, IconButton, Snackbar, TextField } from "../styleguide";
import styles from "./EditSiteDrawer.module.css";
import { useGetSubscriptions, useSetSubscriptions } from "../primitives/db";
import { useSearchParams } from "@solidjs/router";
import { setSiteToEdit, siteToEdit } from "../state";
import { SiteDb } from "../model";

const EditSiteDrawer: Component = () => {
  const [, setSearchParams] = useSearchParams();

  const subscriptionsQuery = useGetSubscriptions();
  const mutation = useSetSubscriptions();

  const [deletedSite, setDeletedSite] = createSignal<(SiteDb & { categoryId?: string }) | null>(
    null,
  );

  const updateSite = () => {
    const siteToEditData = siteToEdit();
    if (!siteToEditData) {
      throw new Error("missing siteToEdit");
    }

    const subscriptions = subscriptionsQuery();
    if (!subscriptions) {
      throw new Error("no subscriptionsQuery.data");
    }

    const newSite = {
      id: siteToEditData.id,
      title: siteToEditData.title,
      xmlUrl: siteToEditData.xmlUrl,
      htmlUrl: siteToEditData.htmlUrl,
      muted: siteToEditData.muted || false,
      deleted: false,
      errorTimestamps: [],
      starred: false,
    };

    const isNewSite = !subscriptions?.categories
      .find(({ id }) => id === siteToEditData.categoryId)
      ?.sites.some(({ id }) => id === siteToEditData.id);

    const updatedData = isNewSite
      ? {
          ...subscriptions,
          categories: subscriptions.categories.map((category) =>
            category.id === siteToEditData.categoryId
              ? {
                  ...category,
                  sites: category.sites.concat(newSite),
                }
              : category,
          ),
        }
      : {
          ...subscriptions,
          categories: subscriptions.categories.map((category) =>
            category.id === siteToEditData.categoryId
              ? {
                  ...category,
                  sites: category.sites.map((site) =>
                    site.id === siteToEditData.id
                      ? {
                          ...site,
                          title: siteToEditData.title,
                          xmlUrl: siteToEditData.xmlUrl,
                          htmlUrl: siteToEditData.htmlUrl,
                          muted: siteToEditData.muted,
                        }
                      : site,
                  ),
                }
              : category,
          ),
        };
    mutation(updatedData);

    setSiteToEdit(null);
  };

  const setDeleted = ({
    categoryId,
    siteId,
    deleted,
  }: {
    categoryId?: string;
    siteId?: string;
    deleted: boolean;
  }) => {
    const subscriptions = subscriptionsQuery();
    if (!subscriptions) {
      throw new Error("no subscriptionsQuery.data");
    }

    return {
      ...subscriptions,
      categories: subscriptions.categories.map((category) =>
        category.id === categoryId
          ? {
              ...category,
              sites: category.sites.map((site) =>
                site.id === siteId
                  ? {
                      ...site,
                      deleted,
                    }
                  : site,
              ),
            }
          : category,
      ),
    };
  };

  const deleteSite = () => {
    const subscriptions = subscriptionsQuery();
    if (!subscriptions) {
      return;
    }

    const categoryId = siteToEdit()?.categoryId;
    const siteId = siteToEdit()?.id;
    const updatedData = setDeleted({
      categoryId,
      siteId,
      deleted: true,
    });

    mutation(updatedData);

    setDeletedSite(siteToEdit());

    setSiteToEdit(null);

    setSearchParams({ site: undefined }, { replace: true });
  };

  const undeleteSite = () => {
    const subscriptions = subscriptionsQuery();
    if (!subscriptions) {
      return;
    }

    const categoryId = deletedSite()?.categoryId;
    const siteId = deletedSite()?.id;
    const updatedData = setDeleted({
      categoryId,
      siteId,
      deleted: false,
    });
    mutation(updatedData);

    setSearchParams({ site: undefined }, { replace: true });
  };

  let nameInputRef: HTMLInputElement;

  let drawerEl: HTMLDialogElement | undefined;

  createEffect(
    () => siteToEdit(),
    (siteToEdit) => {
      if (siteToEdit) {
        drawerEl?.showModal();
      } else {
        drawerEl?.close();
      }
    },
  );

  onSettled(() => {
    drawerEl?.addEventListener('close', () => {
      setSiteToEdit(null)
    })
  })

  return (
    <>
      <dialog id="edit-site-drawer" closedby="any" ref={drawerEl} class="drawer top">
        <div class={styles.topDrawerInner}>
          <div class={styles.closeButtonWrapper}>
            <IconButton
              size="large"
              aria-label="menu"
              command="close"
              commandfor="edit-site-drawer"
            >
              <CloseIcon />
            </IconButton>
          </div>

          <form
            class={styles.content}
            onSubmit={(e) => {
              e.preventDefault();

              updateSite();
            }}
          >
            <TextField
              inputRef={(ref) => {
                nameInputRef = ref;
              }}
              onFocus={() => nameInputRef.select()}
              label="name"
              value={siteToEdit()?.title || ""}
              onChange={(e) => {
                const siteToEditData = siteToEdit();
                if (siteToEditData) {
                  setSiteToEdit({ ...siteToEditData, title: e.currentTarget.value });
                }
              }}
            />
            <TextField
              label="rss link"
              value={siteToEdit()?.xmlUrl || ""}
              onChange={(e) => {
                const siteToEditData = siteToEdit();
                if (siteToEditData) {
                  setSiteToEdit({ ...siteToEditData, xmlUrl: e.currentTarget.value });
                }
              }}
            />
            <TextField
              label="web link"
              value={siteToEdit()?.htmlUrl || ""}
              onChange={(e) => {
                const siteToEditData = siteToEdit();
                if (siteToEditData) {
                  setSiteToEdit({ ...siteToEditData, htmlUrl: e.currentTarget.value });
                }
              }}
            />
            <div class={styles.muteAndDelete}>
              <label>
                <input
                  type="checkbox"
                  name="mute"
                  checked={siteToEdit()?.muted || false}
                  onChange={(e) => {
                    const siteToEditData = siteToEdit();
                    if (siteToEditData) {
                      setSiteToEdit({
                        ...siteToEditData,
                        muted: e.currentTarget.checked,
                      });
                    }
                  }}
                />
                Mute
              </label>
              <Button
                class="warning outlined"
                onClick={(e) => {
                  e.stopPropagation();
                  deleteSite();
                }}
              >
                <DeleteIcon /> delete
              </Button>
            </div>
            <div class={styles.buttons}>
              <Button class="text" onClick={() => setSiteToEdit(null)}>
                cancel
              </Button>
              <Button type="submit">save</Button>
            </div>
          </form>
        </div>
      </dialog>
      <Snackbar
        open={!!deletedSite()}
        message={`Site ${deletedSite()?.title} deleted`}
        onClose={() => {
          setDeletedSite(null);
        }}
        action={
          <Button
            class="text"
            onClick={() => {
              undeleteSite();
              setDeletedSite(null);
            }}
          >
            undo
          </Button>
        }
      />
    </>
  );
};

export default EditSiteDrawer;

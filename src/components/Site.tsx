import { Component, Show } from "solid-js";
import { SiteDb } from "../model";
import {
  Badge,
  EditIcon,
  IconButton,
  LinearProgress,
  UpdateDisabledIcon,
  LinkIcon,
} from "../styleguide";
import { useSearchParams } from "@solidjs/router";

import styles from "./Site.module.css";
import { articles, MAX_ERRORS, setSiteToEdit } from "../state";
import { useSetSubscriptionsLoading } from "../primitives/db";

type Props = {
  site: SiteDb;
  categoryId?: string;
  sx?: Record<string, any>;
};

const Site: Component<Props> = (props) => {
  const [searchParams, setSearchParams] = useSearchParams();

  const isSelected = () => {
    const siteIdSelected = searchParams.site;
    return siteIdSelected === props.site.id;
  };

  const getNumberOfNewArticles = () =>
    articles().filter(({ isNew, siteId }) => isNew && siteId === props.site.id).length;

  const isLoading = useSetSubscriptionsLoading();

  return (
    <li
    class={styles.container}
    >
      {isLoading() ? (
        <div class={styles.progressContainer}>
          <LinearProgress />
        </div>
      ) : (
        <button
          class={styles.siteButton}
          onClick={() => {
            if (searchParams.site === props.site.id) {
              setSearchParams({ ...searchParams, site: undefined }, { replace: true });
            } else {
              setSearchParams(
                { ...searchParams, site: props.site.id, category: props.categoryId },
                { replace: true },
              );
            }
          }}
        >
          {props.site.muted && <UpdateDisabledIcon />}
          <Badge
            badgeContent={getNumberOfNewArticles()}
            // color="primary"
            // sx={{ maxWidth: isSelected() ? 'calc(100% - 5rem)' : 'calc(100% - 1rem)' }}
          >
            <div
              draggable="true"
              onDragStart={(e) => {
                e.dataTransfer?.setData(
                  "text/plain",
                  JSON.stringify({
                    site: props.site,
                    categoryId: props.categoryId,
                  }),
                );
              }}

              class={{
                textEllipsis: true,
                [styles.withErrors]: !!props.site.errorTimestamps.length,
                [styles.withPermanentErrors]: props.site.errorTimestamps.length >= MAX_ERRORS,
              }}
            >
              <div class={styles.siteNameAndLink}>
                <span class={styles.siteName}>{props.site.title} </span>
                <a href={props.site.htmlUrl} target="_blank">
                  <LinkIcon />
                </a>
              </div>
            </div>
          </Badge>

          <div class={styles.buttons}>
            <Show when={isSelected()}>
              <IconButton
                size="small"
                onClick={(e) => {
                  e.stopPropagation();

                  setSiteToEdit({ ...props.site, categoryId: props.categoryId });
                }}
              >
                <EditIcon />
              </IconButton>
            </Show>
          </div>
        </button>
      )}
    </li>
  );
};

export default Site;

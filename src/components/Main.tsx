import { For, createEffect, createMemo, createSignal, onSettled, Loading } from "solid-js";

import styles from "./Main.module.css";
import {
  getArticles,
  getSubscriptions,
  leftDrawerEl,
  scrollToTop,
  setScrollToTop,
  setShowScrollToTop,
} from "../state";
import { useSearchParams } from "@solidjs/router";
import ArticleCard from "./ArticleCard";
import { Chip } from "../styleguide";
import { onSwipe } from "../libs/swipe";
import { createVirtualList } from "@solid-primitives/virtual";
import LoadinPage from "../routes/Loading";
import { SavedArticle } from "../model";

export default function Main() {
  const [searchParams, setSearchParams] = useSearchParams();

  const getSelectedCategoryName = () => {
    const selectedCategoryId = searchParams.category;
    return getSubscriptions()?.categories.find(({ id }) => id === selectedCategoryId)?.name;
  };

  createEffect(
    () => getSelectedCategoryName(),
    (selectedCategoryName) => {
      if (!selectedCategoryName) {
        setSearchParams({ category: undefined });
      }
    },
  );

  const getSelectedSiteName = () => {
    const selectedSiteId = searchParams.site,
      sites = getSubscriptions()?.categories.flatMap(({ sites }) => sites),
      site = sites?.find(({ id }) => id === selectedSiteId);
    return site?.title;
  };

  createEffect(
    () => getSelectedSiteName(),
    (selectedSiteName) => {
      if (!selectedSiteName) {
        setSearchParams({ site: undefined });
      }
    },
  );

  const [numberOfCols, setNumberOfCols] = createSignal(1);

  const getFilteredArticles = createMemo(() => {
    const filteredAndSortedArticles = getArticles()
      ?.filter(({ categoryId, siteId }) => {
        const categoryMatch = searchParams.category ? categoryId === searchParams.category : true;
        const siteMatch = searchParams.site ? siteId === searchParams.site : true;

        return categoryMatch && siteMatch;
      })
      .sort((a1, a2) => {
        const t1 = new Date(a1.article.isoDate || 0).getTime();
        const t2 = new Date(a2.article.isoDate || 0).getTime();
        return t2 - t1;
      });

    const cols = numberOfCols();
    if (cols === 1) {
      return filteredAndSortedArticles;
    }

    return filteredAndSortedArticles.reduce(
      (result, item) => {
        if (
          result[result.length - 1].length !== 0 &&
          result[result.length - 1].length % cols === 0
        ) {
          result.push([item]);
        } else {
          result[result.length - 1].push(item);
        }
        return result;
      },
      [[]] as SavedArticle[][],
    );
  });

  let scrollTargetElement: HTMLDivElement | undefined;

  createEffect(
    () => [scrollToTop(), scrollTargetElement],
    ([scrollToTop, scrollTargetElement]) => {
      if (scrollToTop && scrollTargetElement) {
        scrollTargetElement.scrollTop = 0;
        setScrollToTop(false);
      }
    },
  );

  const scrollToTopWhenSelectionChanges = () => {
    if (scrollTargetElement) {
      scrollTargetElement.scrollTop = 0;
    }
  };
  createEffect(
    () => [getSelectedSiteName(), getSelectedCategoryName()],
    scrollToTopWhenSelectionChanges,
  );

  const [rootHeight, setRootHeight] = createSignal(0);
  const updateColWidth = () => {
    if (scrollTargetElement) {
      const availableWidth = scrollTargetElement.clientWidth;
      const numberOfCols = Math.ceil(availableWidth / 700);
      setNumberOfCols(numberOfCols);
    }
  };

  onSettled(() => {
    const observer = new ResizeObserver(() => {
      updateColWidth();
      setRootHeight(container.clientHeight);
    });
    observer.observe(container);
    updateColWidth();
    setRootHeight(container.clientHeight);
    return () => observer.disconnect();
  });

  const [virtual, onListScroll] = createVirtualList({
    items: () => getFilteredArticles(),
    rootHeight,
    rowHeight: 300,
    overscanCount: 1,
  });

  const onScroll = (e: Event & { currentTarget: HTMLDivElement }) => {
    if (e.currentTarget?.scrollTop > 1000) {
      setShowScrollToTop(true);
    } else {
      setShowScrollToTop(false);
    }
    onListScroll(e);
  };

  // virtual() re-slices visibleItems (and builds an offsets array nothing
  // reads) on every call, and it is read from several reactive sites. Share
  // one computation and gate it on the fields consumers actually use, so
  // scrolling within the same window notifies nobody and <For> keeps its
  // previous run instead of re-diffing the same items.
  const virtualState = createMemo(() => ({ ...virtual(), items: getFilteredArticles() }), {
    equals: (a, b) =>
      a.items === b.items &&
      a.firstIndex === b.firstIndex &&
      a.lastIndex === b.lastIndex &&
      a.containerHeight === b.containerHeight,
  });

  const getVisibleItems = createMemo(() => virtualState().visibleItems);

  let container!: HTMLDivElement;

  return (
    <Loading fallback={<LoadinPage />}>
      <main
        ref={onSwipe((direction) => {
          if (direction === "right") {
            leftDrawerEl()?.showModal();
          }
        })}
        class={styles.main}
      >
        {(!!getSelectedCategoryName() || getSelectedSiteName()) && (
          <div class={styles.selectionChips}>
            {getSelectedCategoryName() && (
              <Chip
                class={["textEllipsis", styles.chip]}
                label={getSelectedCategoryName()}
                color="primary"
                onDelete={() => {
                  setSearchParams({ category: undefined, site: undefined }, { replace: true });
                }}
              />
            )}
            {!!getSelectedSiteName() && (
              <Chip
                class={["textEllipsis", styles.chip]}
                label={getSelectedSiteName()}
                color="secondary"
                onDelete={() => {
                  setSearchParams({ site: undefined }, { replace: true });
                }}
              />
            )}
          </div>
        )}
        {/* min-height: 0 lets this flex item shrink below its content; without
            it the list track (items x rowHeight) forces the container's height,
            rootHeight follows suit and the virtual window becomes every item */}
        <div ref={container} style={{ flex: 1, "min-height": 0 }}>
          <div
            style={{ overflow: "auto", height: "100%" }}
            onScroll={onScroll}
            ref={scrollTargetElement}
          >
            <div
              style={{
                position: "relative",
                width: "100%",
                height: `${virtualState().containerHeight}px`,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  width: "100%",
                  top: `${virtualState().viewerTop}px`,
                }}
              >
                <For each={getVisibleItems()}>
                  {(articlesChunk) =>
                    Array.isArray(articlesChunk) ? (
                      <div class={[styles.articlesRow, styles.listItem]}>
                        <For each={articlesChunk}>{(article) => <ArticleCard {...article} />}</For>
                      </div>
                    ) : (
                      <div class={[styles.articlesRow, styles.listItem]}>
                        <ArticleCard {...articlesChunk} />
                      </div>
                    )
                  }
                </For>
              </div>
            </div>
          </div>
        </div>
      </main>
    </Loading>
  );
}

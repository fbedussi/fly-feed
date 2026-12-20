import {
  Component,
  For,
  createEffect,
  createMemo,
  createSignal,
  onSettled,
  Loading,
} from "solid-js";

import styles from "./Main.module.css";
import {
  articles,
  leftDrawerEl,
  scrollToTop,
  setArticles,
  setScrollToTop,
  setShowScrollToTop,
} from "../state";
import { useSearchParams } from "@solidjs/router";
import ArticleCard from "./ArticleCard";
import { Chip } from "../styleguide";
import { useGetSavedArticles, useGetSubscriptions } from "../primitives/db";
import { onSwipe } from "../libs/swipe";
import { createVirtualList } from "@solid-primitives/virtual";
import LoadinPage from "../routes/Loading";

const Main: Component = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const subscriptions = useGetSubscriptions();

  const getSelectedCategoryName = () => {
    const selectedCategoryId = searchParams.category;
    return subscriptions()?.categories.find(({ id }) => id === selectedCategoryId)?.name;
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
      sites = subscriptions()?.categories.flatMap(({ sites }) => sites),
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

  const savedArticlesQuery = useGetSavedArticles();
  // false until the first article batch lands, so the list can tell
  // "still loading" apart from "loaded and empty"
  const [articlesLoaded, setArticlesLoaded] = createSignal(false);
  createEffect(
    () => savedArticlesQuery(),
    (savedArticles) => {
      if (savedArticles) {
        setArticles(savedArticles);
        setArticlesLoaded(true);
      }
    },
  );

  // parsing dates is only cheap the first time; keep timestamps around for
  // re-sorts so the filter+sort stays light when the list re-runs
  const isoDateTimes = new Map<string, number>();
  const isoDateTime = (isoDate: string | undefined) => {
    const key = isoDate || "";
    let time = isoDateTimes.get(key);
    if (time === undefined) {
      time = new Date(isoDate || 0).getTime();
      isoDateTimes.set(key, time);
    }
    return time;
  };

  const getFilteredArticles = createMemo(() =>
    articles()
      ?.filter(({ categoryId, siteId }) => {
        const categoryMatch = searchParams.category ? categoryId === searchParams.category : true;
        const siteMatch = searchParams.site ? siteId === searchParams.site : true;

        return categoryMatch && siteMatch;
      })
      .sort((a1, a2) => isoDateTime(a2.article.isoDate) - isoDateTime(a1.article.isoDate)),
  );

  let scrollTargetElement: HTMLElement | undefined;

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

  // TODO: handle multi column layout chunking the articles
  const [colWidth, setColWidth] = createSignal(window.innerWidth);
  const [rootHeight, setRootHeight] = createSignal(0);
  const updateColWidth = () => {
    if (scrollTargetElement) {
      const availableWidth = scrollTargetElement.clientWidth - 20;
      const colWidth =
        availableWidth < 700
          ? window.innerWidth
          : availableWidth < 1400
            ? Math.floor(availableWidth / 2)
            : Math.floor(availableWidth / 3);
      setColWidth(colWidth);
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

  const openLeftDrawerOnSwipe = onSwipe((direction) => {
    if (direction === "right") {
      leftDrawerEl()?.showModal();
    }
  });

  const [virtual, onListScroll] = createVirtualList({
    items: () => getFilteredArticles(),
    rootHeight,
    rowHeight: 300,
    overscanCount: 1,
  });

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
        ref={(el) => {
          scrollTargetElement = el;
          openLeftDrawerOnSwipe(el);
        }}
        class={styles.main}
        onScroll={(e) => {
          if (e.currentTarget.scrollTop > 1000) {
            setShowScrollToTop(true);
          } else {
            setShowScrollToTop(false);
          }
        }}
      >
        {(!!getSelectedCategoryName() || getSelectedSiteName()) && (
          <div class={styles.selectionChips}>
            {getSelectedCategoryName() && (
              <Chip
                class={["textEllipsis", styles.chip]}
                label={getSelectedCategoryName()}
                color="primary"
                onDelete={() => {
                  setSearchParams({ category: undefined }, { replace: true });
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
        <div ref={container} style={{ flex: 1, "min-height": 0}}>
          <div style={{ overflow: "auto", height: "100%" }} onScroll={onListScroll}>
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
                <For
                  each={getVisibleItems()}
                  fallback={articlesLoaded() ? <p>No items</p> : <LoadinPage />}
                >
                  {(item) => <ArticleCard {...item} />}
                </For>
              </div>
            </div>
          </div>
        </div>
      </main>
    </Loading>
  );
};

export default Main;

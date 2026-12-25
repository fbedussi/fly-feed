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

const throttle = <T,>(fn: (...args: T[]) => void, delay = 100) => {
  let lastTime = 0;
  return (...args: T[]) => {
    let now = Date.now();
    if (now - lastTime >= delay) {
      fn(...args);
      lastTime = now;
    }
  };
};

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

  const getSortedArticle = createMemo(() => {
    return getArticles().sort((a1, a2) => {
      return a2.article.isoDate > a1.article.isoDate ? 1 : -1;
    });
  });

  const getFilteredArticles = createMemo(() => {
    const filteredAndSortedArticles =
      searchParams.category || searchParams.site
        ? getSortedArticle()?.filter(({ categoryId, siteId }) => {
            const categoryMatch = searchParams.category
              ? categoryId === searchParams.category
              : true;
            const siteMatch = searchParams.site ? siteId === searchParams.site : true;

            return categoryMatch && siteMatch;
          })
        : getSortedArticle();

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
      scrollTargetElement.style.setProperty("--number-of-cols", numberOfCols.toString());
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
    overscanCount: 2,
  });

  const throttledOnListScroll = throttle(onListScroll, 50);
  const onScroll = (e: Event & { currentTarget: HTMLDivElement }) => {
    if (e.currentTarget.scrollTop > 1000) {
      setShowScrollToTop(true);
    } else {
      setShowScrollToTop(false);
    }
    throttledOnListScroll(e);
  };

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
        <div ref={container} class={styles.scrollContainer}>
          <div class={styles.scrollingElement} onScroll={onScroll} ref={scrollTargetElement}>
            <div
              style={{
                position: "relative",
                width: "100%",
                height: `${virtual().containerHeight}px`,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  width: "100%",
                  top: `${virtual().viewerTop}px`,
                }}
              >
                <For each={virtual().visibleItems}>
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

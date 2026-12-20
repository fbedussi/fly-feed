import { arrayRemove, arrayUnion, doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../backend/init";
import { Article, SavedArticle, SubscriptionsDb } from "../model";
import { user } from "../state";
import openDb from "../cache";
import { action, createMemo, createSignal } from "solid-js";

const SUBSCRIPTIONS_COLLECTION_NAME = "subscriptions";

const getSubscriptions = async (userId?: string) => {
  if (!userId) {
    return;
  }
  const docRef = doc(db, SUBSCRIPTIONS_COLLECTION_NAME, userId);
  const querySnapshot = await getDoc(docRef);
  return querySnapshot.data() as SubscriptionsDb;
};

const [subscriptionsVersion, bumpSubscriptions] = createSignal(0);

const subscriptions = createMemo(async () => {
  subscriptionsVersion(); // bump version to invalidate the cache
  const userId = user()?.id;
  if (userId) {
    return getSubscriptions(userId);
  }
});

export const useGetSubscriptions = () => {
  return subscriptions;
};

const setSubscriptions = async (userId: string, subscriptions: SubscriptionsDb) => {
  return await setDoc(doc(db, SUBSCRIPTIONS_COLLECTION_NAME, userId), {
    categories: subscriptions.categories,
  });
};

// A counter rather than a boolean so overlapping calls can't clear the state
// early: the first call to finish would flip a boolean to false while a later
// one is still in flight, while the count only reaches 0 when all have settled.
const [writeCount, setWriteCount] = createSignal(0);

export const useSetSubscriptionsLoading = () => {
  const isLoading = () => writeCount() > 0;
  return isLoading;
};

export const useSetSubscriptions = () => {
  const run = action(function* (subscriptions: SubscriptionsDb) {
    // Read at call time (event handler), not at hook setup: user may still be
    // undefined when the component is created.
    const userId = user()?.id;
    if (!userId) {
      throw new Error("missing user id");
    }
    yield setSubscriptions(userId, subscriptions);
    bumpSubscriptions((prev) => prev + 1);
  });

  // The count is tracked outside the action: writes made inside an action are
  // held until its transaction commits, so an increment in the generator would
  // only land when the action is already done.
  return async (subscriptions: SubscriptionsDb) => {
    setWriteCount((n) => n + 1);
    try {
      await run(subscriptions);
    } finally {
      setWriteCount((n) => n - 1);
    }
  };
};

const ARTICLES_COLLECTION_NAME = "articles";
const [articlesVersion, bumpArticles] = createSignal(0);

const getArticlesCachedOnDevice = async (): Promise<SavedArticle[]> => {
  const db = await openDb();
  const cachedDataParsed = await db.readCache<{ articles: SavedArticle[] } | null>();

  return cachedDataParsed ? cachedDataParsed.articles : [];
};

const getSavedArticles = async (userId?: string) => {
  if (!userId) {
    throw new Error("missing user id");
  }
  const articlesCachedOnDevice = await getArticlesCachedOnDevice();

  const docRef = doc(db, ARTICLES_COLLECTION_NAME, userId);
  const querySnapshot = await getDoc(docRef);
  const savedArticles = ((querySnapshot.data()?.articles || []) as SavedArticle[]).map(
    (article) => ({
      ...article,
      saved: true,
    }),
  );

  const articlesMap = articlesCachedOnDevice
    // since savedArticles are last they will override corresponding cached articles
    .concat(savedArticles)
    .reduce(
      (result, savedArticle) => {
        result[savedArticle.article.link] = savedArticle;
        return result;
      },
      {} as Record<string, SavedArticle>,
    );

  return Object.values(articlesMap);
};

const savedArticles = createMemo(async () => {
  articlesVersion();
  if (user()?.id) {
    return getSavedArticles(user()?.id);
  }
});

export const useGetSavedArticles = () => {
  return savedArticles;
};

const prepareArticleDataForDb = (
  articleData: SavedArticle,
): {
  categoryId: string;
  siteId: string;
  article: Article & { saved: true };
} => ({
  categoryId: articleData.categoryId,
  siteId: articleData.siteId,
  article: {
    ...articleData.article,
    images: articleData.article.images || [],
    saved: true,
  },
});

const saveArticle = async (userId: string, articleData: SavedArticle) => {
  return await setDoc(doc(db, ARTICLES_COLLECTION_NAME, userId), {
    articles: arrayUnion(prepareArticleDataForDb(articleData)),
  });
};

const deleteArticle = async (userId: string, articleData: SavedArticle) => {
  return await setDoc(doc(db, ARTICLES_COLLECTION_NAME, userId), {
    articles: arrayRemove(prepareArticleDataForDb(articleData)),
  });
};

export const useSaveArticle = () => {
  return action(function* (article: SavedArticle) {
    const userId = user()?.id;
    if (!userId) {
      throw new Error("missing user id");
    }
    yield saveArticle(userId, article);
    bumpArticles((prev) => prev + 1);
  });
};

export const useDeleteArticle = () => {
  return action(function* (article: SavedArticle) {
    const userId = user()?.id;
    if (!userId) {
      throw new Error("missing user id");
    }
    yield deleteArticle(userId, article);
    bumpArticles((prev) => prev + 1);
  });
};

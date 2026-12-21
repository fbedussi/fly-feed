import {
  arrayRemove,
  arrayUnion,
  doc,
  getDoc,
  onSnapshot,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { db } from "../backend/init";
import { Article, SavedArticle, SubscriptionsDb } from "../model";
import { setArticles, setSubscriptions, user } from "../state";
import openDb from "../cache";
import { action, createEffect, createRoot } from "solid-js";

const SUBSCRIPTIONS_COLLECTION_NAME = "subscriptions";
const ARTICLES_COLLECTION_NAME = "articles";

createRoot(() =>
  createEffect(
    () => user(),
    (user) => {
      let unsubSubscriptions: () => void;
      let unsubArticles: () => void;
      if (user) {
        getDbSubscriptions(user.id).then((subscriptions) => setSubscriptions(subscriptions));

        unsubSubscriptions = onSnapshot(doc(db, SUBSCRIPTIONS_COLLECTION_NAME, user.id), (doc) => {
          const data = doc.data();
          if (data) {
            setSubscriptions(data as SubscriptionsDb);
          }
        });

        _getSavedArticles(user.id).then((articles) => {
          setArticles(articles);
        });

        unsubArticles = onSnapshot(doc(db, ARTICLES_COLLECTION_NAME, user.id), (doc) => {
          const data = doc.data();
          if (data) {
            mergeSavedArticlesWithCachedArticles(data.articles as SavedArticle[]).then((articles) =>
              setArticles(articles),
            );
          }
        });
      }
      return () => {
        unsubSubscriptions?.();
        unsubArticles?.();
      };
    },
  ),
);

async function getDbSubscriptions(userId?: string) {
  if (!userId) {
    return;
  }
  const docRef = doc(db, SUBSCRIPTIONS_COLLECTION_NAME, userId);
  const querySnapshot = await getDoc(docRef);
  return querySnapshot.data() as SubscriptionsDb;
}

async function setDbSubscriptions(userId: string, subscriptions: SubscriptionsDb) {
  return await setDoc(doc(db, SUBSCRIPTIONS_COLLECTION_NAME, userId), {
    categories: subscriptions.categories,
  });
}

export const setSubscriptionsMutation = action(function* (subscriptions: SubscriptionsDb) {
  const userId = user()?.id;
  if (!userId) {
    throw new Error("missing user id");
  }
  yield setDbSubscriptions(userId, subscriptions);
});

async function getArticlesCachedOnDevice(): Promise<SavedArticle[]> {
  const db = await openDb();
  const cachedDataParsed = await db.readCache<{ articles: SavedArticle[] } | null>();

  return cachedDataParsed ? cachedDataParsed.articles : [];
}

async function _getSavedArticles(userId?: string) {
  if (!userId) {
    throw new Error("missing user id");
  }

  const docRef = doc(db, ARTICLES_COLLECTION_NAME, userId);
  const querySnapshot = await getDoc(docRef);
  let savedData = querySnapshot.data();
  if (savedData === undefined) {
    savedData = { articles: [] };
    setDoc(doc(db, ARTICLES_COLLECTION_NAME, userId), savedData);
  }
  const savedArticles = (savedData.articles as SavedArticle[]).map((article) => ({
    ...article,
    saved: true,
  }));

  return mergeSavedArticlesWithCachedArticles(savedArticles);
}

async function mergeSavedArticlesWithCachedArticles(
  savedArticles: {
    saved?: boolean;
    categoryId: string;
    siteId: string;
    isNew?: boolean | undefined;
    article: Article;
  }[],
) {
  const articlesCachedOnDevice = await getArticlesCachedOnDevice();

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
}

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

async function saveArticle(userId: string, articleData: SavedArticle) {
  return await updateDoc(doc(db, ARTICLES_COLLECTION_NAME, userId), {
    articles: arrayUnion(prepareArticleDataForDb(articleData)),
  });
}

async function deleteArticle(userId: string, articleData: SavedArticle) {
  return await updateDoc(doc(db, ARTICLES_COLLECTION_NAME, userId), {
    articles: arrayRemove(prepareArticleDataForDb(articleData)),
  });
}

export const saveArticleAction = action(function* (article: SavedArticle) {
  const userId = user()?.id;
  if (!userId) {
    throw new Error("missing user id");
  }
  yield saveArticle(userId, article);
});

export const deleteArticleAction = action(function* (article: SavedArticle) {
  const userId = user()?.id;
  if (!userId) {
    throw new Error("missing user id");
  }
  yield deleteArticle(userId, article);
});

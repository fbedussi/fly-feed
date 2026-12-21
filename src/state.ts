import { createSignal } from "solid-js";

import { CategoryDb, SavedArticle, SiteDb, SubscriptionsDb, User } from "./model";

export const [user, setUser] = createSignal<User | null | undefined>(undefined);

export const [getArticles, setArticles] = createSignal<SavedArticle[]>([]);

export const [getSubscriptions, setSubscriptions] = createSignal<SubscriptionsDb>();

export const [siteToEdit, setSiteToEdit] = createSignal<(SiteDb & { categoryId?: string }) | null>(
  null,
);

export const [categoryToEdit, setCategoryToEdit] = createSignal<CategoryDb | null>(null);

export const MAX_ERRORS = 10;

export const [showScrollToTop, setShowScrollToTop] = createSignal(false);

export const [scrollToTop, setScrollToTop] = createSignal(false);

export const [leftDrawerEl, setLeftDrawerEl] = createSignal<HTMLDialogElement | undefined>(
  undefined,
);

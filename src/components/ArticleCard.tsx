import { Article } from "../model";
import { useDeleteArticle, useGetSubscriptions, useSaveArticle } from "../primitives/db";
import { useGetSitesFromSubscriptions } from "../primitives/useGetSitesFromSubscriptions";
import {
  Card,
  CardContent,
  IconButton,
  Link,
  NewIcon,
  StarBorderIcon,
  StarIcon,
} from "../styleguide";
import styles from "./ArticleCard.module.css";

export default function (props: {
  article: Article;
  siteId: string;
  categoryId: string;
  isNew?: boolean;
}) {
  const subscriptions = useGetSubscriptions();

  const getSiteName = () =>
    useGetSitesFromSubscriptions(subscriptions()).find(({ id }) => id === props.siteId)?.title;

  const getCategoryName = (categoryId: string) => {
    return subscriptions()?.categories.find(({ id }) => id === categoryId)?.name;
  };

  const saveArticleMutation = useSaveArticle();
  const deleteArticleMutation = useDeleteArticle();

  return (
    <div class={styles.listItem}>
      <Card class={styles.card}>
        <CardContent class={styles.cardContent}>
          <div class={styles.categoryName}>
            {getCategoryName(props.categoryId)}/{getSiteName()}{" "}
            {props.isNew && (
                <NewIcon />
            )}
          </div>
          <a href={props.article.link} target="_blank" class={styles.title}>
              {props.article.title}
          </a>
          <div class={styles.date}>
            {new Date(props.article.isoDate).toLocaleString(navigator.language, {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </div>
          <div
            class={{
              [styles.imageAndText]: true,
              [styles.oneColumn]: !props.article.images,
            }}
          >
            <div
              // variant="body2"
              class={styles.articleContent}
              // oxlint-disable-next-line solid/no-innerhtml
              innerHTML={props.article.content}
            />
            {!!props.article.images && (
              // oxlint-disable-next-line solid/no-innerhtml
              <div class={styles.imageWrapper} innerHTML={props.article.images[0]} />
            )}
          </div>
        </CardContent>
        <div class={styles.cardActions}>
          <Link href={props.article.link} target="_blank" class={styles.readMore}>
            Read More
          </Link>
          {props.article.saved ? (
            <IconButton color="primary" onClick={() => deleteArticleMutation(props)}>
              <StarIcon />
            </IconButton>
          ) : (
            <IconButton color="primary" onClick={() => saveArticleMutation(props)}>
              <StarBorderIcon />
            </IconButton>
          )}
        </div>
      </Card>
    </div>
  );
}

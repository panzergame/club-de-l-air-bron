import * as React from "react"
import { getImage, GatsbyImage, ImageDataLike } from "gatsby-plugin-image"
import { useTranslation } from "gatsby-plugin-react-i18next"
import { Link } from "./lang"
import { useTranslatedTitle } from "./use_translated_title"
import * as styles from "./card.module.css"

type ContentCardProps = {
  title: string
  subtitle?: string
  url: string
  image?: ImageDataLike | null
  // "contain" for cut-out pictures that must not be cropped.
  fit?: "cover" | "contain"
  // CSS aspect-ratio, so every card of a grid lines up whatever the source picture.
  ratio?: string
}

const ContentCard: React.FC<ContentCardProps> = ({ title, subtitle, url, image, fit = "cover", ratio = "4 / 3" }) => {
  const data = image ? getImage(image) : undefined

  return (
    <Link to={url} className={styles.card}>
      <div className={fit === "contain" ? `${styles.media} ${styles.contain}` : styles.media} style={{ aspectRatio: ratio }}>
        {data && <GatsbyImage image={data} alt="" className={styles.image} objectFit={fit} />}
      </div>
      <div className={styles.body}>
        <h3 className={styles.title}>{title}</h3>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      </div>
    </Link>
  )
}

export type ArticleSummary = {
  documentId: string
  slug: string
  titre: string
  auteur?: string
  couverture: { localFile: ImageDataLike }[]
}

export const ArticleCard: React.FC<{ article: ArticleSummary; ratio?: string }> = ({ article, ratio }) => {
  const { t } = useTranslation()
  const title = useTranslatedTitle("article")
  return (
    <ContentCard
      title={title(article.documentId, article.titre)}
      subtitle={article.auteur ? t("byAuthor", { author: article.auteur }) : undefined}
      url={`/article/${article.slug}/`}
      image={article.couverture[0]?.localFile}
      ratio={ratio}
    />
  )
}

type CardGridProps = React.PropsWithChildren<{
  twoOnPhones?: boolean
  // For a fixed set of three cards, so no row is left with an empty slot.
  three?: boolean
  // A single swipeable row on phones, for a short list that would leave one card alone.
  scrollOnPhones?: boolean
}>

export const CardGrid: React.FC<CardGridProps> = ({ twoOnPhones, three, scrollOnPhones, children }) => {
  const classes = [styles.grid, twoOnPhones && styles.twoOnPhones, three && styles.three, scrollOnPhones && styles.scrollOnPhones]
  return <div className={classes.filter(Boolean).join(" ")}>{children}</div>
}

export default ContentCard

import * as React from "react"
import { Link } from "gatsby"
import { getImage, GatsbyImage, ImageDataLike } from "gatsby-plugin-image"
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

export const CardGrid: React.FC<React.PropsWithChildren<{ twoOnPhones?: boolean }>> = ({ twoOnPhones, children }) => (
  <div className={twoOnPhones ? `${styles.grid} ${styles.twoOnPhones}` : styles.grid}>{children}</div>
)

export default ContentCard

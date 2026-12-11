import * as React from "react"
import * as styles from "./hero.module.css"

type HeroProps = {
  // A StaticImage built by the caller: its props must be literals in the file that uses it.
  image: React.ReactNode
  eyebrow?: string
  title: React.ReactNode
  lead?: React.ReactNode
  actions?: React.ReactNode
}

const Hero: React.FC<HeroProps> = ({ image, eyebrow, title, lead, actions }) => (
  <section className={styles.hero}>
    <div className={styles.image}>{image}</div>
    <div className={styles.shade} />
    <div className={`container ${styles.content}`}>
      {eyebrow && <p className={styles.eyebrow}>{eyebrow}</p>}
      <h1 className={styles.title}>{title}</h1>
      {lead && <p className={styles.lead}>{lead}</p>}
      {actions && <div className={styles.actions}>{actions}</div>}
    </div>
  </section>
)

export default Hero

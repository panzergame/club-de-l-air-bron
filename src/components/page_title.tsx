import * as React from "react"
import * as styles from "./page_title.module.css"

type PageTitleProps = {
  eyebrow?: string
  title: React.ReactNode
  lead?: React.ReactNode
}

const PageTitle: React.FC<PageTitleProps> = ({ eyebrow, title, lead }) => (
  <div className={styles.block}>
    {eyebrow && <p className={styles.eyebrow}>{eyebrow}</p>}
    <h1 className="m-0">{title}</h1>
    {lead && <p className={styles.lead}>{lead}</p>}
  </div>
)

export default PageTitle

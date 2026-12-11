import * as React from "react"
import * as styles from "./info_card.module.css"

type InfoCardProps = React.PropsWithChildren<{
  title: string
  action?: React.ReactNode
}>

const InfoCard: React.FC<InfoCardProps> = ({ title, action, children }) => (
  <div className={styles.card}>
    <h3 className={styles.title}>{title}</h3>
    <div className={styles.body}>{children}</div>
    {action && <div className={styles.action}>{action}</div>}
  </div>
)

export default InfoCard

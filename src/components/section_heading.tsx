import * as React from "react"
import { Link } from "gatsby"
import * as styles from "./section_heading.module.css"

const SectionHeading: React.FC<{ title: string; link?: { to: string; label: string } }> = ({ title, link }) => (
  <div className={styles.heading}>
    <h2 className="m-0">{title}</h2>
    {link && <Link to={link.to} className="fw-semibold text-decoration-none">{link.label} →</Link>}
  </div>
)

export default SectionHeading

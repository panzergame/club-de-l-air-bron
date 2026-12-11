import * as React from "react"
import { Link } from "gatsby"
import { StaticImage } from "gatsby-plugin-image"
import { FACEBOOK_URL, MEETING_PLACE } from "../club"
import * as styles from "./footer.module.css"

const Footer: React.FC = () => (
  <footer className={styles.footer}>
    <div className={styles.columns}>
      <div className={styles.column}>
        <StaticImage
          src="../../resources/images/logo-club-clair.png"
          alt="Logo du Club de l'air Lyon-Bron"
          className={styles.logo}
          height={56}
          placeholder="none"
          layout="constrained"
        />
        <p className="mb-0">Club de maquettisme et d'aviation de la région lyonnaise.</p>
      </div>
      <div className={styles.column}>
        <h2 className={styles.heading}>Réunions</h2>
        <span>Un samedi sur deux</span>
        <span>
          {MEETING_PLACE.streetAddress}, {MEETING_PLACE.postalCode} {MEETING_PLACE.addressLocality}
        </span>
      </div>
      <div className={styles.column}>
        <h2 className={styles.heading}>Suivre le club</h2>
        <a href={FACEBOOK_URL} className={styles.link}>Facebook</a>
        <Link to="/contact/" className={styles.link}>Contact</Link>
      </div>
    </div>
    <div className={styles.copyright}>© Club de l'air Lyon-Bron</div>
  </footer>
)

export default Footer

import * as React from "react"
import { StaticImage } from "gatsby-plugin-image"
import { FACEBOOK_URL, MEETING_PLACE, formatAddress } from "../club"
import { useTranslation } from "gatsby-plugin-react-i18next"
import { Link } from "./lang"
import * as styles from "./footer.module.css"

const Footer: React.FC = () => {
  const { t } = useTranslation()
  return (
    <footer className={styles.footer}>
      <div className={styles.columns}>
        <div className={styles.column}>
          <StaticImage
            src="../../resources/images/logo-club-clair.png"
            alt={t("logoAlt")}
            className={styles.logo}
            height={56}
            placeholder="none"
            layout="constrained"
          />
          <p className="mb-0">{t("footer.tagline")}</p>
        </div>
        <div className={styles.column}>
          <h2 className={styles.heading}>{t("footer.meetings")}</h2>
          <span>{t("footer.when")}</span>
          <span>
            {formatAddress(MEETING_PLACE)}
          </span>
        </div>
        <div className={styles.column}>
          <h2 className={styles.heading}>{t("footer.follow")}</h2>
          <a href={FACEBOOK_URL} className={styles.link}>Facebook</a>
          <Link to="/contact/" className={styles.link}>{t("nav.contact")}</Link>
        </div>
      </div>
      <div className={styles.copyright}>© Club de l'air Lyon-Bron</div>
    </footer>
  )
}

export default Footer

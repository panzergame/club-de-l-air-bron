import * as React from "react"
import { useTranslation } from "gatsby-plugin-react-i18next"
import { Link } from "./lang"
import type { Notice } from "../i18n"
import * as styles from "./translation_notice.module.css"

type TranslationNoticeProps = {
  notice: Notice
  subject: "article" | "show" | "page"
  // Path of the page without its language, to link to the French original.
  path: string
}

// Tells English readers that a text written by club members comes from French. Interface
// strings are translated silently; only member content carries this notice.
const TranslationNotice: React.FC<TranslationNoticeProps> = ({ notice, subject, path }) => {
  const { t } = useTranslation()
  if (!notice) {
    return null
  }
  return (
    <div className={styles.notice}>
      <span className={styles.message}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={styles.icon}>
          <path d="m5 8 6 6" /><path d="m4 14 6-6 2-3" /><path d="M2 5h12" /><path d="M7 2h1" /><path d="m22 22-5-10-5 10" /><path d="M14 18h6" />
        </svg>
        <strong>{t(notice === "translated" ? `notice.${subject}Translated` : `notice.${subject}Original`)}</strong>
      </span>
      {notice === "translated" && (
        <Link to={path} language="fr" hrefLang="fr" className={styles.link}>
          {t("notice.readOriginal")} →
        </Link>
      )}
    </div>
  )
}

export default TranslationNotice

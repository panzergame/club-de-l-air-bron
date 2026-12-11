import * as React from "react"
import { graphql } from "gatsby"
import type { HeadFC, PageProps } from "gatsby"
import { useTranslation } from "gatsby-plugin-react-i18next"
import type { TFunction } from "i18next"
import PageContainer from "../components/page_container"
import Mardown from "../components/mardown"
import TranslationNotice from "../components/translation_notice"
import Seo, { PageI18n, useSiteMetadata, excerpt } from "../components/seo"
import Breadcrumb, { breadcrumbJsonLd, withCurrentTitle } from "../components/breadcrumb"
import { headT, LocalesData } from "../components/head_t"
import { useLang } from "../components/lang"
import { Lang, asLang, formatDate, localizeEntry } from "../i18n"

// e.g. "Organisée le 15 janvier 2024 à Lyon par l'AMAC", leaving out what is unknown.
const heldLine = (t: TFunction, lang: Lang, exposition: { isoDate?: string; lieu?: string; organisateur?: string }) => {
  const parts = [
    exposition.isoDate && t("exhibitions.heldDate", { date: formatDate(exposition.isoDate, lang) }),
    exposition.lieu && t("exhibitions.heldPlace", { lieu: exposition.lieu }),
    exposition.organisateur && t("exhibitions.heldBy", { organisateur: exposition.organisateur }),
  ].filter(Boolean)
  return parts.length > 0 ? [t("exhibitions.held"), ...parts].join(" ") : null
}

const Exposition: React.FC<PageProps<LocalesData, any>> = ({ pageContext }) => {
  const { t } = useTranslation()
  const lang = useLang()
  const exposition = localizeEntry(pageContext, lang)
  const held = heldLine(t, lang, exposition)

  return (
    <PageContainer>
      <Breadcrumb items={withCurrentTitle(exposition.breadcrumb, exposition.titre)} />
      <h1 className="m-0">{exposition.titre}</h1>
      {held && <p className="mt-3 mb-4 text-body-secondary">{held}</p>}
      <TranslationNotice notice={exposition.notice} subject="page" path={`/exposition/${exposition.slug}/`} />
      <div lang={exposition.notice === "original" ? "fr" : undefined}>
        <Mardown content={exposition.content} />
      </div>
    </PageContainer>
  )
}

export default Exposition

export const query = graphql`
  query ExpositionPage($language: String!) {
    locales: allLocale(filter: { language: { eq: $language } }) {
      edges {
        node {
          ns
          data
          language
        }
      }
    }
  }
`

export const Head: HeadFC<LocalesData, any> = ({ data, location, pageContext }) => {
  const t = headT(data)
  const { siteUrl } = useSiteMetadata()
  const i18n: PageI18n = pageContext.i18n
  const lang = asLang(i18n.language)
  const exposition = localizeEntry(pageContext, lang)
  return (
    <Seo
      t={t}
      i18n={i18n}
      title={exposition.titre}
      description={excerpt(
        exposition.content?.data?.childMarkdownRemark?.rawMarkdownBody,
        t("exhibitions.seoFallback", {
          titre: exposition.titre,
          lieu: exposition.lieu,
          date: formatDate(exposition.isoDate, lang),
          organisateur: exposition.organisateur,
        })
      )}
      pathname={location.pathname}
      image={exposition.couverture?.[0]?.localFile?.childImageSharp?.resize?.src}
      type="article"
      jsonLd={breadcrumbJsonLd(siteUrl, lang, t, withCurrentTitle(exposition.breadcrumb, exposition.titre))}
    />
  )
}

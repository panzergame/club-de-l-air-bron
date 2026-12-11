import * as React from "react"
import { graphql } from "gatsby"
import type { HeadFC, PageProps } from "gatsby"
import type { ImageDataLike } from "gatsby-plugin-image"
import { useTranslation } from "gatsby-plugin-react-i18next"
import PageContainer from "../components/page_container"
import PageTitle from "../components/page_title"
import ContentCard, { CardGrid } from "../components/content_card"
import Seo, { PageI18n, useSiteMetadata } from "../components/seo"
import Breadcrumb, { breadcrumbJsonLd, Crumb } from "../components/breadcrumb"
import { headT, LocalesData } from "../components/head_t"
import { asLang } from "../i18n"

type DomaineContext = {
  i18n: PageI18n
  domaine: { tag: string; slug: string }
  echelles: { title: string; tag: string; image?: ImageDataLike; count: number }[]
  breadcrumb: Crumb[]
}

const Page: React.FC<PageProps<LocalesData, DomaineContext>> = ({ pageContext }) => {
  const { t } = useTranslation()
  const { domaine, echelles, breadcrumb } = pageContext

  return (
    <PageContainer>
      <Breadcrumb items={breadcrumb} />
      <PageTitle eyebrow={t("galleries.eyebrow")} title={t(`domaines.${domaine.tag}`)} />
      <CardGrid twoOnPhones>
        {echelles.map((echelle) => (
          <ContentCard
            key={echelle.tag}
            title={echelle.title}
            subtitle={t("galleries.builds", { count: echelle.count })}
            url={`/galeries/${domaine.slug}/${echelle.tag}/`}
            image={echelle.image}
            ratio="1 / 1"
          />
        ))}
      </CardGrid>
    </PageContainer>
  )
}

export default Page

export const query = graphql`
  query Domaine($language: String!) {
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

export const Head: HeadFC<LocalesData, DomaineContext> = ({ data, location, pageContext }) => {
  const t = headT(data)
  const { siteUrl } = useSiteMetadata()
  const { i18n, domaine, breadcrumb } = pageContext
  const title = t(`domaines.${domaine.tag}`)
  return (
    <Seo
      t={t}
      i18n={i18n}
      title={t("galleries.domainSeoTitle", { domaine: title })}
      description={t("galleries.domainSeoDescription", { domaine: title })}
      pathname={location.pathname}
      jsonLd={breadcrumbJsonLd(siteUrl, asLang(i18n.language), t, breadcrumb)}
    />
  )
}

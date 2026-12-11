import * as React from "react"
import { graphql } from "gatsby"
import type { HeadFC, PageProps } from "gatsby"
import type { ImageDataLike } from "gatsby-plugin-image"
import { useTranslation } from "gatsby-plugin-react-i18next"
import PageContainer from "../components/page_container"
import PageTitle from "../components/page_title"
import ContentCard, { CardGrid } from "../components/content_card"
import Seo, { PageI18n } from "../components/seo"
import { headT, LocalesData } from "../components/head_t"

type GaleriesContext = {
  i18n: PageI18n
  domaines: { tag: string; slug: string; image: ImageDataLike }[]
}

const Page: React.FC<PageProps<LocalesData, GaleriesContext>> = ({ pageContext }) => {
  const { t } = useTranslation()
  return (
    <PageContainer>
      <PageTitle title={t("galleries.title")} lead={t("galleries.lead")} />
      <CardGrid>
        {pageContext.domaines.map((domaine) => (
          <ContentCard key={domaine.tag} title={t(`domaines.${domaine.tag}`)} url={`/galeries/${domaine.slug}/`} image={domaine.image} fit="contain" />
        ))}
      </CardGrid>
    </PageContainer>
  )
}

export default Page

export const query = graphql`
  query Galeries($language: String!) {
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

export const Head: HeadFC<LocalesData, GaleriesContext> = ({ data, location, pageContext }) => {
  const t = headT(data)
  return <Seo t={t} i18n={pageContext.i18n} title={t("galleries.seoTitle")} description={t("galleries.seoDescription")} pathname={location.pathname} />
}

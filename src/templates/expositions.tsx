import * as React from "react"
import { graphql } from "gatsby"
import type { HeadFC, PageProps } from "gatsby"
import type { ImageDataLike } from "gatsby-plugin-image"
import PageContainer from "../components/page_container"
import PageTitle from "../components/page_title"
import ContentCard, { CardGrid } from "../components/content_card"
import { useTranslation } from "gatsby-plugin-react-i18next"
import Seo, { PageI18n } from "../components/seo"
import { headT, LocalesData } from "../components/head_t"
import { useLang } from "../components/lang"
import { useTranslatedTitle } from "../components/use_translated_title"
import { Lang, formatDate, yearOf } from "../i18n"

type Exposition = {
  documentId: string
  slug: string
  titre: string
  lieu?: string
  isoDate?: string
  couverture: { localFile: ImageDataLike }[]
}

type ExpositionsData = LocalesData & { allStrapiExposition: { nodes: Exposition[] } }

const subtitle = (exposition: Exposition, lang: Lang) =>
  [exposition.isoDate && formatDate(exposition.isoDate, lang), exposition.lieu].filter(Boolean).join(" · ")

// Nodes arrive newest first, so years come out in descending order.
const byYear = (expositions: Exposition[], other: string) => {
  const groups = new Map<string, Exposition[]>()
  for (const exposition of expositions) {
    const year = exposition.isoDate ? yearOf(exposition.isoDate) : other
    groups.set(year, [...(groups.get(year) ?? []), exposition])
  }
  return [...groups.entries()]
}

const Page: React.FC<PageProps<ExpositionsData>> = ({ data }) => {
  const { t } = useTranslation()
  const lang = useLang()
  const title = useTranslatedTitle("exposition")
  return (
  <PageContainer>
    <PageTitle eyebrow={t("exhibitions.title")} title={t("exhibitions.pageTitle")} lead={t("exhibitions.lead")} />
    {byYear(data.allStrapiExposition.nodes, t("exhibitions.other")).map(([year, expositions]) => (
      <section key={year} className="mb-5">
        <h2 className="mb-4">{year}</h2>
        <CardGrid twoOnPhones>
          {expositions.map((exposition) => (
            <ContentCard
              key={exposition.slug}
              title={title(exposition.documentId, exposition.titre)}
              subtitle={subtitle(exposition, lang)}
              url={`/exposition/${exposition.slug}/`}
              image={exposition.couverture[0]?.localFile}
              ratio="3 / 4"
            />
          ))}
        </CardGrid>
      </section>
    ))}
  </PageContainer>
  )
}

export default Page

export const query = graphql`
  query ExpositionsList($language: String!) {
    allStrapiExposition(sort: { date: DESC }) {
      nodes {
        documentId
        slug
        titre
        lieu
        isoDate: date
        couverture {
          localFile {
            childImageSharp {
              gatsbyImageData(width: 400, height: 534, placeholder: NONE)
            }
          }
        }
      }
    }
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

export const Head: HeadFC<ExpositionsData, { i18n: PageI18n }> = ({ data, location, pageContext }) => {
  const t = headT(data)
  return <Seo t={t} i18n={pageContext.i18n} title={t("exhibitions.title")} description={t("exhibitions.seoDescription")} pathname={location.pathname} />
}

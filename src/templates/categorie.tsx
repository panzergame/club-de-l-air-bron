import * as React from "react"
import { graphql } from "gatsby"
import type { HeadFC, PageProps } from "gatsby"
import { useTranslation } from "gatsby-plugin-react-i18next"
import { Link } from "../components/lang"
import PageContainer from "../components/page_container"
import PageTitle from "../components/page_title"
import { ArticleCard, ArticleSummary, CardGrid } from "../components/content_card"
import Seo, { PageI18n, useSiteMetadata } from "../components/seo"
import Breadcrumb, { breadcrumbJsonLd, Crumb } from "../components/breadcrumb"
import { headT, LocalesData } from "../components/head_t"
import { asLang } from "../i18n"
import * as styles from "./categorie.module.css"

type CategorieContext = {
  i18n: PageI18n
  domaine: { tag: string; slug: string; echelles: { title: string; tag: string }[] }
  echelle: { title: string; tag: string }
  breadcrumb: Crumb[]
}

type CategorieData = LocalesData & {
  allStrapiArticle: { nodes: ArticleSummary[] }
}

const Page: React.FC<PageProps<CategorieData, CategorieContext>> = ({ data, pageContext }) => {
  const { t } = useTranslation()
  const { domaine, echelle, breadcrumb } = pageContext

  return (
    <PageContainer>
      <Breadcrumb items={breadcrumb} />
      <div className={styles.heading}>
        <PageTitle eyebrow={t("galleries.eyebrow")} title={t("galleries.scaleTitle", { domaine: t(`domaines.${domaine.tag}`), echelle: echelle.title })} />
        {domaine.echelles.length > 1 && (
          <nav className={styles.scales} aria-label={t("galleries.otherScales")}>
            <span className={styles.scalesLabel}>{t("galleries.scale")}</span>
            {domaine.echelles.map((other) => (
              <Link
                key={other.tag}
                to={`/galeries/${domaine.slug}/${other.tag}/`}
                className={other.tag === echelle.tag ? `${styles.scale} ${styles.scaleActive}` : styles.scale}
              >
                {other.title}
              </Link>
            ))}
          </nav>
        )}
      </div>
      <CardGrid twoOnPhones>
        {data.allStrapiArticle.nodes.map((article) => (
          <ArticleCard key={article.slug} article={article} ratio="1 / 1" />
        ))}
      </CardGrid>
    </PageContainer>
  )
}

export default Page

export const query = graphql`
  query CategorieArticles($domaineTag: String!, $echelleTitle: String!, $language: String!) {
    allStrapiArticle(filter: { domaine: { eq: $domaineTag }, echelle: { eq: $echelleTitle } }, sort: { date: DESC }) {
      nodes {
        documentId
        slug
        titre
        auteur
        couverture {
          localFile {
            childImageSharp {
              gatsbyImageData(width: 400, height: 400, placeholder: NONE)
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

export const Head: HeadFC<CategorieData, CategorieContext> = ({ data, location, pageContext }) => {
  const t = headT(data)
  const { siteUrl } = useSiteMetadata()
  const { i18n, domaine, echelle, breadcrumb } = pageContext
  const params = { domaine: t(`domaines.${domaine.tag}`), echelle: echelle.title }
  return (
    <Seo
      t={t}
      i18n={i18n}
      title={t("galleries.scaleTitle", params)}
      description={t("galleries.scaleSeoDescription", params)}
      pathname={location.pathname}
      jsonLd={breadcrumbJsonLd(siteUrl, asLang(i18n.language), t, breadcrumb)}
    />
  )
}

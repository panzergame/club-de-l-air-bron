import * as React from "react"
import { graphql, Link } from "gatsby"
import type { HeadFC, PageProps } from "gatsby"
import PageContainer from "../components/page_container"
import PageTitle from "../components/page_title"
import { ArticleCard, ArticleSummary, CardGrid } from "../components/content_card"
import Seo, { useSiteMetadata } from "../components/seo"
import Breadcrumb, { breadcrumbJsonLd, Crumb } from "../components/breadcrumb"
import * as styles from "./categorie.module.css"

type CategorieContext = {
  domaine: { title: string; slug: string; echelles: { title: string; tag: string }[] }
  echelle: { title: string; tag: string }
  breadcrumb: Crumb[]
}

type CategorieData = {
  allStrapiArticle: { nodes: ArticleSummary[] }
}

const Page: React.FC<PageProps<CategorieData, CategorieContext>> = ({ data, pageContext }) => {
  const { domaine, echelle, breadcrumb } = pageContext

  return (
    <PageContainer>
      <Breadcrumb items={breadcrumb} />
      <div className={styles.heading}>
        <PageTitle eyebrow="Galerie" title={`${domaine.title} au ${echelle.title}`} />
        {domaine.echelles.length > 1 && (
          <nav className={styles.scales} aria-label="Autres échelles">
            <span className={styles.scalesLabel}>Échelle</span>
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
  query CategorieArticles($domaineTag: String!, $echelleTitle: String!) {
    allStrapiArticle(filter: { domaine: { eq: $domaineTag }, echelle: { eq: $echelleTitle } }, sort: { date: DESC }) {
      nodes {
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
  }
`

export const Head: HeadFC<CategorieData, CategorieContext> = ({ location, pageContext }) => {
  const { siteUrl } = useSiteMetadata()
  const { domaine, echelle, breadcrumb } = pageContext
  return (
    <Seo
      title={`${domaine.title} au ${echelle.title}`}
      description={`${domaine.title} au ${echelle.title} : les maquettes réalisées par les membres du Club de l'air Lyon-Bron.`}
      pathname={location.pathname}
      jsonLd={breadcrumbJsonLd(siteUrl, breadcrumb)}
    />
  )
}

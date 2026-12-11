import * as React from "react"
import { graphql, Link } from "gatsby"
import type { HeadFC, PageProps } from "gatsby"
import { GatsbyImage, getImage, ImageDataLike } from "gatsby-plugin-image"
import PageContainer from "../components/page_container"
import Mardown from "../components/mardown"
import ContentCard, { CardGrid } from "../components/content_card"
import Seo, { useSiteMetadata, absoluteUrl, excerpt } from "../components/seo"
import Breadcrumb, { breadcrumbJsonLd, Crumb } from "../components/breadcrumb"
import * as styles from "./article.module.css"

type ArticleData = {
  cover: { couverture: { localFile: ImageDataLike }[] } | null
  related: { nodes: { slug: string; titre: string; auteur?: string; couverture: { localFile: ImageDataLike }[] }[] }
}

const Page: React.FC<PageProps<ArticleData, any>> = ({ data, pageContext }) => {
  const breadcrumb: Crumb[] = pageContext.breadcrumb
  const cover = getImage(data.cover?.couverture?.[0]?.localFile ?? null)
  // The crumb before the article is its scale page, when the article has one.
  const galleryCrumb = breadcrumb.length > 2 ? breadcrumb[breadcrumb.length - 2] : undefined

  return (
    <PageContainer>
      <Breadcrumb items={breadcrumb} />
      <h1 className="m-0">{pageContext.titre}</h1>
      <div className={styles.meta}>
        {pageContext.domaineTitle && <span className={styles.tag}>{pageContext.domaineTitle}</span>}
        {pageContext.echelle && <span className={styles.tag}>{pageContext.echelle}</span>}
        <span className={styles.byline}>
          {pageContext.auteur && <>Par {pageContext.auteur} · </>}publié le {pageContext.date}
        </span>
      </div>

      {cover && <GatsbyImage image={cover} alt={pageContext.titre} className={styles.cover} objectFit="contain" />}

      <div className={styles.content}>
        <Mardown content={pageContext.content} />
      </div>

      {data.related.nodes.length > 0 && (
        <section className={styles.related}>
          <div className={styles.relatedHeading}>
            <h2 className="m-0">Dans la même galerie</h2>
            {galleryCrumb && <Link to={galleryCrumb.url} className="fw-semibold text-decoration-none">Voir toute la galerie →</Link>}
          </div>
          <CardGrid twoOnPhones>
            {data.related.nodes.map((article) => (
              <ContentCard
                key={article.slug}
                title={article.titre}
                subtitle={article.auteur ? `Par ${article.auteur}` : undefined}
                url={`/article/${article.slug}/`}
                image={article.couverture[0]?.localFile}
                ratio="1 / 1"
              />
            ))}
          </CardGrid>
        </section>
      )}
    </PageContainer>
  )
}

export default Page

export const query = graphql`
  query ArticleExtras($slug: String!, $domaine: String, $echelle: String) {
    cover: strapiArticle(slug: { eq: $slug }) {
      couverture {
        localFile {
          childImageSharp {
            gatsbyImageData(width: 1200, placeholder: BLURRED)
          }
        }
      }
    }
    related: allStrapiArticle(
      filter: { domaine: { eq: $domaine }, echelle: { eq: $echelle }, slug: { ne: $slug } }
      sort: { date: DESC }
      limit: 3
    ) {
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

export const Head: HeadFC = ({ location, pageContext }) => {
  const { siteUrl } = useSiteMetadata()
  const article = pageContext as any
  const description = excerpt(
    article.content?.data?.childMarkdownRemark?.rawMarkdownBody,
    `Maquette ${article.domaineOf ?? ""} ${article.titre} au ${article.echelle}, réalisée par ${article.auteur}, membre du Club de l'air Lyon-Bron.`.replace(/\s+/g, " ")
  )
  const image = article.couverture?.[0]?.localFile?.childImageSharp?.resize?.src
  return (
    <Seo
      title={article.titre}
      description={description}
      pathname={location.pathname}
      image={image}
      type="article"
      jsonLd={[{
        "@type": "Article",
        headline: article.titre,
        description,
        datePublished: article.isoDate,
        author: { "@type": "Person", name: article.auteur },
        publisher: { "@type": "SportsClub", name: "Club de l'air Lyon-Bron", url: `${siteUrl}/` },
        mainEntityOfPage: absoluteUrl(siteUrl, location.pathname),
        ...(image && { image: [absoluteUrl(siteUrl, image)] }),
      }, breadcrumbJsonLd(siteUrl, article.breadcrumb)]}
    />
  )
}

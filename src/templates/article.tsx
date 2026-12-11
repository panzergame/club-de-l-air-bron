import * as React from "react"
import { graphql } from "gatsby"
import type { HeadFC, PageProps } from "gatsby"
import { GatsbyImage, getImage, ImageDataLike } from "gatsby-plugin-image"
import PageContainer from "../components/page_container"
import Mardown from "../components/mardown"
import { ArticleCard, ArticleSummary, CardGrid } from "../components/content_card"
import SectionHeading from "../components/section_heading"
import Seo, { useSiteMetadata, absoluteUrl, excerpt } from "../components/seo"
import Breadcrumb, { breadcrumbJsonLd, Crumb } from "../components/breadcrumb"
import * as styles from "./article.module.css"

type ArticleData = {
  cover: { couverture: { localFile: ImageDataLike }[] } | null
  related: { nodes: ArticleSummary[] }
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
          <SectionHeading
            title="Dans la même galerie"
            link={galleryCrumb && { to: galleryCrumb.url, label: "Voir toute la galerie" }}
          />
          <CardGrid twoOnPhones>
            {data.related.nodes.map((article) => (
              <ArticleCard key={article.slug} article={article} ratio="1 / 1" />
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
            gatsbyImageData(width: 640, placeholder: BLURRED)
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

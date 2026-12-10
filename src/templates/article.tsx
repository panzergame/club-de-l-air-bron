import * as React from "react"
import type { HeadFC, PageProps } from "gatsby"
import Layout from "../components/layout"
import Mardown from "../components/mardown"
import Seo, { useSiteMetadata, absoluteUrl, excerpt } from "../components/seo"
import Breadcrumb, { breadcrumbJsonLd } from "../components/breadcrumb"

const Page: React.FC<PageProps> = ({ pageContext }) => {
  return (
    <Layout>
      <Breadcrumb items={pageContext.breadcrumb}/>
	    <h1 className="h2">{pageContext.titre}</h1>
	    <p>Crée le {pageContext.date} par {pageContext.auteur}</p>
      <Mardown content={pageContext.content}/>
    </Layout>
  )
}

export default Page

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
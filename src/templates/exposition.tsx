import * as React from "react"
import type { HeadFC, PageProps } from "gatsby"
import PageContainer from "../components/page_container"
import Mardown from "../components/mardown"
import Seo, { useSiteMetadata, excerpt } from "../components/seo"
import Breadcrumb, { breadcrumbJsonLd } from "../components/breadcrumb"

const Exposition: React.FC<PageProps> = ({ pageContext }) => {
  return (
    <PageContainer>
      <Breadcrumb items={pageContext.breadcrumb}/>
	    <h1 className="h2">{pageContext.titre}</h1>
	    <p>Organisé le {pageContext.date} à {pageContext.lieu} par {pageContext.organisateur}</p>
      <Mardown content={pageContext.content}/>
    </PageContainer>
  )
}

export default Exposition

export const Head: HeadFC = ({ location, pageContext }) => {
  const { siteUrl } = useSiteMetadata()
  const exposition = pageContext as any
  return (
    <Seo
      title={exposition.titre}
      description={excerpt(
        exposition.content?.data?.childMarkdownRemark?.rawMarkdownBody,
        `${exposition.titre} : exposition de maquettes à ${exposition.lieu} le ${exposition.date}, organisée par ${exposition.organisateur}, avec le Club de l'air Lyon-Bron.`
      )}
      pathname={location.pathname}
      image={exposition.couverture?.[0]?.localFile?.childImageSharp?.resize?.src}
      type="article"
      jsonLd={breadcrumbJsonLd(siteUrl, exposition.breadcrumb)}
    />
  )
}
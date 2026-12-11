import * as React from "react"
import type { HeadFC, PageProps } from "gatsby"
import PageContainer from "../components/page_container"
import ContentCard from "../components/content_card"
import Seo, { useSiteMetadata } from "../components/seo"
import Breadcrumb, { breadcrumbJsonLd } from "../components/breadcrumb"
import {Row, Col} from "react-bootstrap"

const Page: React.FC<PageProps> = ({ pageContext }) => {
  return (
    <PageContainer>
      <Breadcrumb items={pageContext.breadcrumb}/>
	    <h1 className="h2">{pageContext.domaine.title} { pageContext.echelle.title }</h1>

      <Row xs={1} sm={2} lg={3} className="g-4">
        {
          pageContext.articles.map(article => (
            <Col key={article.slug}>
              <ContentCard title={article.title} url={`/article/${article.slug}/`} image={article.image}/>
            </Col>
          ))
        }
      </Row>
    </PageContainer>
  )
}

export default Page

export const Head: HeadFC = ({ location, pageContext }) => {
  const { siteUrl } = useSiteMetadata()
  const { domaine, echelle, breadcrumb } = pageContext as any
  return (
    <Seo
      title={`${domaine.title} au ${echelle.title}`}
      description={`${domaine.title} au ${echelle.title} : les maquettes réalisées par les membres du Club de l'air Lyon-Bron.`}
      pathname={location.pathname}
      jsonLd={breadcrumbJsonLd(siteUrl, breadcrumb)}
    />
  )
}

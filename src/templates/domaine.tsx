import * as React from "react"
import type { HeadFC, PageProps } from "gatsby"
import PageContainer from "../components/page_container"
import ContentCard from "../components/content_card"
import Seo, { useSiteMetadata } from "../components/seo"
import Breadcrumb, { breadcrumbJsonLd } from "../components/breadcrumb"
import {Row, Col} from "react-bootstrap"

const Page: React.FC<PageProps> = ({ pageContext }) => {
  const { domaine, echelles, breadcrumb } = pageContext as any

  return (
    <PageContainer>
      <Breadcrumb items={breadcrumb}/>
      <h1 className="h2">{domaine.title}</h1>

      <Row xs={1} sm={2} lg={3} className="g-4 justify-content-center">
        {
          echelles.map(echelle => (
            <Col key={echelle.tag}>
              <ContentCard title={echelle.title} url={`/galeries/${domaine.slug}/${echelle.tag}/`} image={echelle.image}/>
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
  const { domaine, breadcrumb } = pageContext as any
  return (
    <Seo
      title={`Galerie ${domaine.title}`}
      description={`${domaine.title} : les maquettes réalisées par les membres du Club de l'air Lyon-Bron, classées par échelle.`}
      pathname={location.pathname}
      jsonLd={breadcrumbJsonLd(siteUrl, breadcrumb)}
    />
  )
}

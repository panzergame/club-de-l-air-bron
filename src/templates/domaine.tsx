import * as React from "react"
import type { HeadFC, PageProps } from "gatsby"
import Layout from "../components/layout"
import ContentCard from "../components/content_card"
import Seo from "../components/seo"
import {Row, Col} from "react-bootstrap"

const Page: React.FC<PageProps> = ({ pageContext }) => {
  const { domaine, echelles } = pageContext as any

  return (
    <Layout>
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
    </Layout>
  )
}

export default Page

export const Head: HeadFC = ({ location, pageContext }) => {
  const { domaine } = pageContext as any
  return (
    <Seo
      title={`Galerie ${domaine.title}`}
      description={`${domaine.title} : les maquettes réalisées par les membres du Club de l'air Lyon-Bron, classées par échelle.`}
      pathname={location.pathname}
    />
  )
}

import * as React from "react"
import type { HeadFC, PageProps } from "gatsby"
import { graphql, useStaticQuery, Link } from 'gatsby'
import PageContainer from "../components/page_container"
import DomainCard from "../components/domain_card"
import Seo from "../components/seo"
import {Row, Col} from "react-bootstrap"

const Page: React.FC<PageProps> = ({ pageContext }) => {
    const domaines = pageContext;

    return (
    <PageContainer>
        <h1 className="h2">Galeries</h1>
        <Row xs={1} sm={2} lg={3} className="g-4">
        {
            Object.values(domaines).map((domaine) => (
              <Col key={domaine.tag}>
                <DomainCard domaine={domaine}/>
              </Col>
            ))
        }
        </Row>
	</PageContainer>
  )
}



export default Page

export const Head: HeadFC = ({ location }) => (
  <Seo title="Galeries de maquettes" description="Les maquettes des membres du Club de l'air Lyon-Bron : avions, blindés et voitures, classés par échelle." pathname={location.pathname} />
)

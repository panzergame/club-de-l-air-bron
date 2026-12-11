import * as React from "react"
import type { HeadFC, PageProps } from "gatsby"
import { Link } from "gatsby"
import {Container, Row, Col } from "react-bootstrap"
import PageContainer from "../components/page_container"
import Seo from "../components/seo"
import { StaticImage } from "gatsby-plugin-image"

const Page: React.FC<PageProps> = () => {
  return (
    <PageContainer>
      <Container fluid>
        <Row>
          <Col>
            <h1 className="h2">À propos</h1>
            <p>
            Le Club de l'Air, est une association crée à Voiron (Isère) en 1968, et qui est installée à Bron depuis 1972. Il regroupe toutes les personnes s'intéressant à l'aviation au sens large : historiens, photographes, spotters et/ou maquettistes 
            </p>
          </Col>
        </Row>
        <Row>
          <Col>
            <StaticImage src="../../resources/images/club/membre-club.jpg" alt="Membres du Club de l'air Lyon-Bron" objectFit="contain" className="h-100" placeholder="none"/>
          </Col>
        </Row>
        <Row class="mt-5">
          <Col>
            <h3>Activités du club</h3>

            <p>Le club se réunit régulièrement dans ses locaux à Bron, <Link to="/reunions">nos réunions</Link>,
            dans un atelier permanent avec aérographe et autres petits matériels.</p>
            
            <p>Tout au long de l'année les membres du clubs participent à de nombreuses <Link to="/expositions">expositions</Link> en France et à l'international (Angleterre, Hongrie...).</p>
            <p>Enfin, le club à pour objectif d'organiser annuellement une exposition à Bron, pour plus d'infos voir <Link to="/notre_exposition">notre exposition</Link>.</p>
          </Col>
        </Row>
        <Row>
          <Col sm={6}>
            <StaticImage src="../../resources/images/club/club01.jpg" alt="Membres du club montant leurs maquettes autour de la grande table du local" objectFit="contain" className="h-100" placeholder="none"/>
          </Col>
          <Col sm={6}>
            <StaticImage src="../../resources/images/club/club02.jpg" alt="L'atelier du club et son poste de peinture à l'aérographe" objectFit="contain" className="h-100" placeholder="none"/>
          </Col>
        </Row>
      </Container>
    </PageContainer>
  )
}

export default Page

export const Head: HeadFC = ({ location }) => (
  <Seo title="Le club" description="Le Club de l'air, créé en 1968 et installé à Bron depuis 1972, réunit maquettistes, historiens, photographes et passionnés d'aviation de la région lyonnaise." pathname={location.pathname} />
)

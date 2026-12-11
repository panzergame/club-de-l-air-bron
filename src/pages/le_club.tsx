import * as React from "react"
import type { HeadFC, PageProps } from "gatsby"
import { Link } from "gatsby"
import { Row, Col } from "react-bootstrap"
import { StaticImage } from "gatsby-plugin-image"
import PageContainer from "../components/page_container"
import PageTitle from "../components/page_title"
import InfoCard from "../components/info_card"
import Seo from "../components/seo"

const Page: React.FC<PageProps> = () => (
  <PageContainer>
    <PageTitle
      eyebrow="Le club"
      title="À propos"
      lead="Le Club de l'air est une association créée à Voiron (Isère) en 1968 et installée à Bron depuis 1972. Il regroupe toutes les personnes qui s'intéressent à l'aviation au sens large : historiens, photographes, spotters et maquettistes."
    />

    <StaticImage
      src="../../resources/images/club/membre-club.jpg"
      alt="Membres du Club de l'air Lyon-Bron"
      placeholder="blurred"
      className="rounded mb-5"
    />

    <h2 className="mb-4">Activités du club</h2>
    <Row className="g-4 mb-5">
      <Col md={4}>
        <InfoCard title="Réunions" action={<Link to="/reunions/">Nos réunions →</Link>}>
          <p>Le club se réunit régulièrement dans ses locaux à Bron, dans un atelier permanent avec aérographe et autres petits matériels.</p>
        </InfoCard>
      </Col>
      <Col md={4}>
        <InfoCard title="Expositions" action={<Link to="/expositions/">Les expositions →</Link>}>
          <p>Tout au long de l'année, les membres du club participent à de nombreuses expositions en France et à l'international (Angleterre, Hongrie…).</p>
        </InfoCard>
      </Col>
      <Col md={4}>
        <InfoCard title="Notre exposition" action={<Link to="/notre_exposition/">Notre exposition →</Link>}>
          <p>Le club a pour objectif d'organiser chaque année une exposition de maquettes à Bron.</p>
        </InfoCard>
      </Col>
    </Row>

    <Row className="g-4">
      <Col sm={6}>
        <StaticImage
          src="../../resources/images/club/club01.jpg"
          alt="Membres du club montant leurs maquettes autour de la grande table du local"
          placeholder="blurred"
          className="rounded h-100"
        />
      </Col>
      <Col sm={6}>
        <StaticImage
          src="../../resources/images/club/club02.jpg"
          alt="L'atelier du club et son poste de peinture à l'aérographe"
          placeholder="blurred"
          className="rounded h-100"
        />
      </Col>
    </Row>
  </PageContainer>
)

export default Page

export const Head: HeadFC = ({ location }) => (
  <Seo title="Le club" description="Le Club de l'air, créé en 1968 et installé à Bron depuis 1972, réunit maquettistes, historiens, photographes et passionnés d'aviation de la région lyonnaise." pathname={location.pathname} />
)

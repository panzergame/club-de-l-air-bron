import * as React from "react"
import type { HeadFC, PageProps } from "gatsby"
import { graphql, Link, useStaticQuery } from "gatsby"
import { Row, Col } from "react-bootstrap"
import { StaticImage } from "gatsby-plugin-image"
import PageContainer from "../components/page_container"
import PageTitle from "../components/page_title"
import InfoCard from "../components/info_card"
import PlaceMap from "../components/place_map"
import Seo, { useSiteMetadata, absoluteUrl } from "../components/seo"
import { useExpositionUpcoming } from "../components/use_exposition_upcoming"
import {
  EXPOSITION,
  FACEBOOK_URL,
  expositionTitle,
  expositionSchedule,
  expositionPriceText,
  expositionJsonLd,
  isExpositionUpcoming,
} from "../club"
import poster from "../../resources/images/expo/bron2026.jpg"

const venueAddress = `${EXPOSITION.venue.streetAddress}, ${EXPOSITION.venue.postalCode} ${EXPOSITION.venue.addressLocality}`

const Upcoming: React.FC = () => (
  <>
    <PageTitle
      eyebrow="Notre exposition"
      title={expositionTitle()}
      lead={`Le Club de l'air Lyon-Bron vous accueille pour deux jours d'exposition de maquettes à l'${EXPOSITION.venue.name}.`}
    />
    <Row className="g-5">
      <Col md={5} lg={4}>
        <StaticImage src="../../resources/images/expo/bron2026.jpg" alt="Affiche de l'exposition de maquettes de Bron" placeholder="blurred" className="rounded shadow-sm" />
      </Col>
      <Col md={7} lg={8}>
        <Row className="g-4 mb-4">
          <Col lg={6}>
            <InfoCard title="Horaires">
              <p>{expositionSchedule()}</p>
            </InfoCard>
          </Col>
          <Col lg={6}>
            <InfoCard title="Entrée">
              <p>{expositionPriceText()}</p>
            </InfoCard>
          </Col>
          <Col lg={6}>
            <InfoCard title="Au programme">
              <p>{EXPOSITION.activities}</p>
            </InfoCard>
          </Col>
          <Col lg={6}>
            <InfoCard title="Lieu" action={<a href={`geo:${EXPOSITION.venue.latitude},${EXPOSITION.venue.longitude}`}>Ouvrir dans une application de cartes →</a>}>
              <p>{EXPOSITION.venue.name}<br />{venueAddress}</p>
            </InfoCard>
          </Col>
        </Row>
        <PlaceMap latitude={EXPOSITION.venue.latitude} longitude={EXPOSITION.venue.longitude} />
      </Col>
    </Row>
  </>
)

const Past: React.FC = () => (
  <>
    <PageTitle
      eyebrow="Notre exposition"
      title="L'exposition de Bron"
      lead="Chaque année, le club organise une exposition de maquettes à Bron. La prochaine édition sera annoncée ici dès que ses dates seront fixées."
    />
    <p>
      En attendant, suivez les nouvelles du club sur <a href={FACEBOOK_URL}>Facebook</a> ou retrouvez les{" "}
      <Link to="/expositions/">expositions auxquelles participe le club</Link>.
    </p>
  </>
)

const Page: React.FC<PageProps> = () => {
  const upcoming = useExpositionUpcoming()

  return (
    <PageContainer>
      {upcoming ? <Upcoming /> : <Past />}
      <StaticImage
        src="../../resources/images/expo/expo_panorama.jpg"
        alt="Vue d'ensemble des tables de l'exposition de maquettes de Bron"
        placeholder="blurred"
        className="rounded mt-5"
      />
    </PageContainer>
  )
}

export default Page

export const Head: HeadFC = ({ location }) => {
  const { siteUrl } = useSiteMetadata()
  const { site } = useStaticQuery<{ site: { buildTime: string } }>(graphql`
    query NotreExpositionBuildTime {
      site {
        buildTime
      }
    }
  `)
  // Search engines read the built page: an Event entry for a show that is over would be wrong.
  const upcoming = isExpositionUpcoming(new Date(site.buildTime))

  return (
    <Seo
      title="Notre exposition de maquettes à Bron"
      description={
        upcoming
          ? `Exposition de maquettes du Club de l'air Lyon-Bron à l'${EXPOSITION.venue.name}, Bron. ${expositionSchedule()}. ${EXPOSITION.activities}.`
          : "Chaque année, le Club de l'air Lyon-Bron organise une exposition de maquettes à Bron."
      }
      pathname={location.pathname}
      image={upcoming ? poster : undefined}
      jsonLd={upcoming ? expositionJsonLd(siteUrl, absoluteUrl(siteUrl, poster)) : undefined}
    />
  )
}

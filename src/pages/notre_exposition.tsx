import * as React from "react"
import type { HeadFC, PageProps } from "gatsby"
import { Link } from "gatsby"
import { Row, Col } from "react-bootstrap"
import { GatsbyImage, StaticImage } from "gatsby-plugin-image"
import PageContainer from "../components/page_container"
import PageTitle from "../components/page_title"
import InfoCard from "../components/info_card"
import PlaceMap from "../components/place_map"
import Seo, { useSiteMetadata, absoluteUrl } from "../components/seo"
import { useExposition } from "../components/use_exposition"
import {
  Exposition,
  FACEBOOK_URL,
  formatAddress,
  expositionSchedule,
  expositionPriceText,
  expositionJsonLd,
} from "../club"

type Poster = ReturnType<typeof useExposition>["poster"]

const Upcoming: React.FC<{ expo: Exposition; poster: Poster }> = ({ expo, poster }) => (
  <>
    <PageTitle
      eyebrow="Notre exposition"
      title={expo.name}
      lead={`Le Club de l'air Lyon-Bron vous accueille pour deux jours d'exposition de maquettes à l'${expo.venue.name}.`}
    />
    <Row className="g-5">
      <Col md={5} lg={4}>
        {poster && <GatsbyImage image={poster.image} alt={poster.alt} className="rounded shadow-sm" />}
      </Col>
      <Col md={7} lg={8}>
        <Row className="g-4 mb-4">
          <Col lg={6}>
            <InfoCard title="Horaires">
              <p>{expositionSchedule(expo)}</p>
            </InfoCard>
          </Col>
          <Col lg={6}>
            <InfoCard title="Entrée">
              <p>{expositionPriceText(expo)}</p>
            </InfoCard>
          </Col>
          <Col lg={6}>
            <InfoCard title="Au programme">
              <p>{expo.activities}</p>
            </InfoCard>
          </Col>
          <Col lg={6}>
            <InfoCard title="Lieu" action={<a href={`geo:${expo.venue.latitude},${expo.venue.longitude}`}>Ouvrir dans une application de cartes →</a>}>
              <p>{expo.venue.name}<br />{formatAddress(expo.venue)}</p>
            </InfoCard>
          </Col>
        </Row>
        <PlaceMap latitude={expo.venue.latitude} longitude={expo.venue.longitude} />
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
  const { expo, poster, upcoming } = useExposition()

  return (
    <PageContainer>
      {expo && upcoming ? <Upcoming expo={expo} poster={poster} /> : <Past />}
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
  // Search engines read the built page: an Event entry for a show that is over would be wrong.
  const { expo, poster, upcomingAtBuild } = useExposition()
  const shown = upcomingAtBuild && expo ? expo : null

  return (
    <Seo
      title="Notre exposition de maquettes à Bron"
      description={
        shown
          ? `Exposition de maquettes du Club de l'air Lyon-Bron à l'${shown.venue.name}, ${shown.venue.addressLocality}. ${expositionSchedule(shown)}. ${shown.activities}.`
          : "Chaque année, le Club de l'air Lyon-Bron organise une exposition de maquettes à Bron."
      }
      pathname={location.pathname}
      image={shown ? poster?.url : undefined}
      jsonLd={shown && poster ? expositionJsonLd(shown, siteUrl, absoluteUrl(siteUrl, poster.url)) : undefined}
    />
  )
}

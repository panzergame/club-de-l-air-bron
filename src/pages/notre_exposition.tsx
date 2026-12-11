import * as React from "react"
import type { HeadFC, PageProps } from "gatsby"
import PageContainer from "../components/page_container"
import { MapContainer, TileLayer, Marker } from 'react-leaflet'
import {Container, Row, Col } from "react-bootstrap"
import { StaticImage } from "gatsby-plugin-image"
import Seo, { useSiteMetadata, absoluteUrl } from "../components/seo"
import { EXPOSITION, expositionSchedule, expositionPriceText, expositionJsonLd } from "../club"
import poster from "../../resources/images/expo/bron2026.jpg"

const VENUE: [number, number] = [EXPOSITION.venue.latitude, EXPOSITION.venue.longitude]

const Page: React.FC<PageProps> = () => {
  return (
    <PageContainer>
      <h1 className="h2">L'exposition de Bron</h1>

      <Container>
        <Row>
          <Col>
            <StaticImage class="my-5" src="../../resources/images/expo/expo_panorama.jpg" alt="Vue d'ensemble des tables de l'exposition de maquettes de Bron" objectFit="contain" className="h-100" placeholder="none"/>
          </Col>
        </Row>
        <Row>
          <Col sm={5}>
            <StaticImage src="../../resources/images/expo/bron2026.jpg" alt="Affiche de l'exposition de maquettes de Bron" objectFit="contain" className="h-100" placeholder="none"/>
          </Col>
          <Col class="my-auto" sm={7}>
            <p>Le club de l'air de bron est heureux de vous annoncer une exposition sur deux jours à l'{EXPOSITION.venue.name.toLowerCase()} de Bron</p>

            <h3>Activités</h3>
            {EXPOSITION.activities}

            <h3>Horaire</h3>
            {expositionSchedule()}
            <h3>Lieu</h3>
            <a href={`geo:${VENUE.join(",")}`}>{EXPOSITION.venue.name}</a>, {EXPOSITION.venue.streetAddress} {EXPOSITION.venue.postalCode} {EXPOSITION.venue.addressLocality}

            <MapContainer style={{ height: '400px' }} center={VENUE} zoom={25} scrollWheelZoom={true}>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <Marker position={VENUE}>
              </Marker>
            </MapContainer>

            <h3>Accès</h3>
            {expositionPriceText()}
          </Col>
        </Row>
      </Container>


    </PageContainer>
  )
}

export default Page

export const Head: HeadFC = ({ location }) => {
  const { siteUrl } = useSiteMetadata()
  return (
    <Seo
      title="Notre exposition de maquettes à Bron"
      description={`Exposition de maquettes du Club de l'air Lyon-Bron à l'${EXPOSITION.venue.name}, Bron. ${expositionSchedule()}. ${EXPOSITION.activities}.`}
      pathname={location.pathname}
      image={poster}
      jsonLd={expositionJsonLd(siteUrl, absoluteUrl(siteUrl, poster))}
    />
  )
}

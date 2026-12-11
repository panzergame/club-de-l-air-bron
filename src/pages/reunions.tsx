import * as React from "react"
import type { HeadFC, PageProps } from "gatsby"
import PageContainer from "../components/page_container"
import { MapContainer, TileLayer, Marker } from 'react-leaflet'
import Seo from "../components/seo"
import { MEETING_PLACE } from "../club"

const PLACE: [number, number] = [MEETING_PLACE.latitude, MEETING_PLACE.longitude]

const Page: React.FC<PageProps> = () => {
  return (
    <PageContainer>
      <h1 className="h2">Réunions</h1>
      <p>Le club se retrouve régulièrement un samedi sur deux au <a href={`geo:${PLACE.join(",")}`}>{MEETING_PLACE.streetAddress} {MEETING_PLACE.postalCode} {MEETING_PLACE.addressLocality}</a></p>
      <iframe className="w-100 mt-5" height="800" frameborder="0" scrolling="no"
        src="https://calendar.google.com/calendar/embed?height=600&wkst=2&ctz=Europe%2FParis&showPrint=0&mode=WEEK&showTz=0&showTitle=0&src=MTM3OWE4YTYyMDQ0ZmM4MDRiMzM2YjEyYzlhN2ZiZDhhY2E5Y2Y3MWY4N2RjNjNlZGRhZTA2MDkyZGVhNzVlNEBncm91cC5jYWxlbmRhci5nb29nbGUuY29t&src=ZnIuZnJlbmNoI2hvbGlkYXlAZ3JvdXAudi5jYWxlbmRhci5nb29nbGUuY29t&color=%23b39ddb&color=%23009688"></iframe>
      <MapContainer style={{ height: '400px' }} center={PLACE} zoom={25} scrollWheelZoom={true}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={PLACE}>
        </Marker>
      </MapContainer>
    </PageContainer>
  )
}

export default Page

export const Head: HeadFC = ({ location }) => (
  <Seo
    title="Réunions du club à Bron"
    description={`Le Club de l'air Lyon-Bron se réunit un samedi sur deux au ${MEETING_PLACE.streetAddress}, ${MEETING_PLACE.postalCode} ${MEETING_PLACE.addressLocality} : calendrier et plan d'accès.`}
    pathname={location.pathname}
  />
)

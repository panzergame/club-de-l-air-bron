import * as React from "react"
import type { HeadFC, PageProps } from "gatsby"
import { Row, Col } from "react-bootstrap"
import PageContainer from "../components/page_container"
import PageTitle from "../components/page_title"
import InfoCard from "../components/info_card"
import PlaceMap from "../components/place_map"
import Seo from "../components/seo"
import { MEETING_PLACE } from "../club"

const CALENDAR_URL =
  "https://calendar.google.com/calendar/embed?hl=fr&height=600&wkst=2&ctz=Europe%2FParis&showPrint=0&mode=WEEK&showTz=0&showTitle=0&src=MTM3OWE4YTYyMDQ0ZmM4MDRiMzM2YjEyYzlhN2ZiZDhhY2E5Y2Y3MWY4N2RjNjNlZGRhZTA2MDkyZGVhNzVlNEBncm91cC5jYWxlbmRhci5nb29nbGUuY29t&src=ZnIuZnJlbmNoI2hvbGlkYXlAZ3JvdXAudi5jYWxlbmRhci5nb29nbGUuY29t&color=%23b39ddb&color=%23009688"

const address = `${MEETING_PLACE.streetAddress}, ${MEETING_PLACE.postalCode} ${MEETING_PLACE.addressLocality}`

const Page: React.FC<PageProps> = () => (
  <PageContainer>
    <PageTitle
      eyebrow="Réunions"
      title="Un samedi sur deux à Bron"
      lead="Le club se retrouve dans son local pour monter, peindre et échanger. Les nouveaux venus sont les bienvenus : passez nous voir."
    />

    <Row className="g-4 mb-5">
      <Col lg={4}>
        <InfoCard title="Adresse" action={<a href={`geo:${MEETING_PLACE.latitude},${MEETING_PLACE.longitude}`}>Ouvrir dans une application de cartes →</a>}>
          <p>{address}</p>
        </InfoCard>
      </Col>
      <Col lg={8}>
        <PlaceMap latitude={MEETING_PLACE.latitude} longitude={MEETING_PLACE.longitude} />
      </Col>
    </Row>

    <h2 className="mb-4">Calendrier</h2>
    <iframe title="Calendrier des réunions du club" className="w-100 border-0 rounded bg-white" style={{ height: "clamp(480px, 75vh, 720px)" }} src={CALENDAR_URL} />
  </PageContainer>
)

export default Page

export const Head: HeadFC = ({ location }) => (
  <Seo
    title="Réunions du club à Bron"
    description={`Le Club de l'air Lyon-Bron se réunit un samedi sur deux au ${MEETING_PLACE.streetAddress}, ${MEETING_PLACE.postalCode} ${MEETING_PLACE.addressLocality} : calendrier et plan d'accès.`}
    pathname={location.pathname}
  />
)

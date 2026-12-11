import * as React from "react"
import { graphql } from "gatsby"
import type { HeadFC, PageProps } from "gatsby"
import { useTranslation } from "gatsby-plugin-react-i18next"
import { Row, Col } from "react-bootstrap"
import PageContainer from "../components/page_container"
import PageTitle from "../components/page_title"
import InfoCard from "../components/info_card"
import PlaceMap from "../components/place_map"
import Seo, { PageI18n } from "../components/seo"
import { headT, LocalesData } from "../components/head_t"
import { useLang } from "../components/lang"
import { MEETING_PLACE, formatAddress } from "../club"
import type { Lang } from "../i18n"

// `hl` sets the language of the calendar's own interface.
const calendarUrl = (lang: Lang) =>
  `https://calendar.google.com/calendar/embed?hl=${lang}&height=600&wkst=2&ctz=Europe%2FParis&showPrint=0&mode=WEEK&showTz=0&showTitle=0&src=MTM3OWE4YTYyMDQ0ZmM4MDRiMzM2YjEyYzlhN2ZiZDhhY2E5Y2Y3MWY4N2RjNjNlZGRhZTA2MDkyZGVhNzVlNEBncm91cC5jYWxlbmRhci5nb29nbGUuY29t&src=ZnIuZnJlbmNoI2hvbGlkYXlAZ3JvdXAudi5jYWxlbmRhci5nb29nbGUuY29t&color=%23b39ddb&color=%23009688`

const address = formatAddress(MEETING_PLACE)

const Page: React.FC<PageProps> = () => {
  const { t } = useTranslation()
  const lang = useLang()
  return (
    <PageContainer>
      <PageTitle eyebrow={t("meetings.eyebrow")} title={t("meetings.title")} lead={t("meetings.lead")} />

      <Row className="g-4 mb-5">
        <Col lg={4}>
          <InfoCard title={t("meetings.address")} action={<a href={`geo:${MEETING_PLACE.latitude},${MEETING_PLACE.longitude}`}>{t("openInMaps")}</a>}>
            <p>{address}</p>
          </InfoCard>
        </Col>
        <Col lg={8}>
          <PlaceMap latitude={MEETING_PLACE.latitude} longitude={MEETING_PLACE.longitude} />
        </Col>
      </Row>

      <h2 className="mb-4">{t("meetings.calendar")}</h2>
      <iframe title={t("meetings.calendarTitle")} className="w-100 border-0 rounded bg-white" style={{ height: "clamp(480px, 75vh, 720px)" }} src={calendarUrl(lang)} />
    </PageContainer>
  )
}

export default Page

export const query = graphql`
  query Reunions($language: String!) {
    locales: allLocale(filter: { language: { eq: $language } }) {
      edges {
        node {
          ns
          data
          language
        }
      }
    }
  }
`

export const Head: HeadFC<LocalesData, { i18n: PageI18n }> = ({ data, location, pageContext }) => {
  const t = headT(data)
  return (
    <Seo
      t={t}
      i18n={pageContext.i18n}
      title={t("meetings.seoTitle")}
      description={t("meetings.seoDescription", { address })}
      pathname={location.pathname}
    />
  )
}

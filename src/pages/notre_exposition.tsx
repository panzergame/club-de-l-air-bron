import * as React from "react"
import { graphql } from "gatsby"
import type { HeadFC, PageProps } from "gatsby"
import { Trans, useTranslation } from "gatsby-plugin-react-i18next"
import { Link, useLang } from "../components/lang"
import { Row, Col } from "react-bootstrap"
import { GatsbyImage, StaticImage } from "gatsby-plugin-image"
import PageContainer from "../components/page_container"
import PageTitle from "../components/page_title"
import InfoCard from "../components/info_card"
import PlaceMap from "../components/place_map"
import TranslationNotice from "../components/translation_notice"
import Seo, { PageI18n, useSiteMetadata, absoluteUrl } from "../components/seo"
import { headT, LocalesData } from "../components/head_t"
import { useExposition } from "../components/use_exposition"
import {
  Exposition,
  FACEBOOK_URL,
  formatAddress,
  expositionSchedule,
  expositionPriceText,
  expositionJsonLd,
} from "../club"
import { asLang } from "../i18n"

const PATH = "/notre_exposition/"

type Poster = ReturnType<typeof useExposition>["poster"]

const Upcoming: React.FC<{ expo: Exposition; poster: Poster; translated: boolean }> = ({ expo, poster, translated }) => {
  const { t } = useTranslation()
  const lang = useLang()
  return (
    <>
      <PageTitle eyebrow={t("show.eyebrow")} title={expo.name} lead={t("show.lead", { venue: expo.venue.name })} />
      {lang === "en" && <TranslationNotice notice={translated ? "translated" : "original"} subject="show" path={PATH} />}
      <Row className="g-5">
        <Col md={5} lg={4}>
          {poster && <GatsbyImage image={poster.image} alt={poster.alt ?? t("show.posterAlt", { name: expo.name })} className="rounded shadow-sm" />}
        </Col>
        <Col md={7} lg={8}>
          <Row className="g-4 mb-4">
            <Col lg={6}>
              <InfoCard title={t("show.hours")}>
                <p>{expositionSchedule(expo, lang)}</p>
              </InfoCard>
            </Col>
            <Col lg={6}>
              <InfoCard title={t("show.admission")}>
                <p>{expositionPriceText(expo, lang)}</p>
              </InfoCard>
            </Col>
            <Col lg={6}>
              <InfoCard title={t("show.programme")}>
                <p>{expo.activities}</p>
              </InfoCard>
            </Col>
            <Col lg={6}>
              <InfoCard title={t("show.venue")} action={<a href={`geo:${expo.venue.latitude},${expo.venue.longitude}`}>{t("openInMaps")}</a>}>
                <p>{expo.venue.name}<br />{formatAddress(expo.venue)}</p>
              </InfoCard>
            </Col>
          </Row>
          <PlaceMap latitude={expo.venue.latitude} longitude={expo.venue.longitude} />
        </Col>
      </Row>
    </>
  )
}

const Past: React.FC = () => {
  const { t } = useTranslation()
  return (
    <>
      <PageTitle eyebrow={t("show.eyebrow")} title={t("show.pastTitle")} lead={t("show.pastLead")} />
      <p>
        <Trans i18nKey="show.pastText" components={{ facebook: <a href={FACEBOOK_URL} />, exhibitions: <Link to="/expositions/" /> }} />
      </p>
    </>
  )
}

const Page: React.FC<PageProps> = () => {
  const { t } = useTranslation()
  const { expo, poster, upcoming, translated } = useExposition(useLang())

  return (
    <PageContainer>
      {expo && upcoming ? <Upcoming expo={expo} poster={poster} translated={translated} /> : <Past />}
      <StaticImage
        src="../../resources/images/expo/expo_panorama.jpg"
        alt={t("show.panoramaAlt")}
        placeholder="blurred"
        className="rounded mt-5"
      />
    </PageContainer>
  )
}

export default Page

export const query = graphql`
  query NotreExpositionPage($language: String!) {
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
  const lang = asLang(pageContext.i18n.language)
  const { siteUrl } = useSiteMetadata()
  // Search engines read the built page: an Event entry for a show that is over would be wrong.
  const { expo, poster, upcomingAtBuild } = useExposition(lang)
  const shown = upcomingAtBuild && expo ? expo : null

  return (
    <Seo
      t={t}
      i18n={pageContext.i18n}
      title={t("show.seoTitle")}
      description={
        shown
          ? t("show.seoDescription", {
              venue: shown.venue.name,
              town: shown.venue.addressLocality,
              schedule: expositionSchedule(shown, lang),
              activities: shown.activities,
            })
          : t("show.seoPast")
      }
      pathname={location.pathname}
      image={shown ? poster?.url : undefined}
      jsonLd={
        shown && poster
          ? expositionJsonLd(shown, lang, siteUrl, absoluteUrl(siteUrl, location.pathname), absoluteUrl(siteUrl, poster.url))
          : undefined
      }
    />
  )
}

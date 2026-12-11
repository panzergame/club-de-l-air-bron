import * as React from "react"
import { graphql } from "gatsby"
import type { HeadFC, PageProps } from "gatsby"
import { useTranslation } from "gatsby-plugin-react-i18next"
import { Link } from "../components/lang"
import { Row, Col } from "react-bootstrap"
import { StaticImage } from "gatsby-plugin-image"
import PageContainer from "../components/page_container"
import PageTitle from "../components/page_title"
import InfoCard from "../components/info_card"
import Seo, { PageI18n } from "../components/seo"
import { headT, LocalesData } from "../components/head_t"

const Page: React.FC<PageProps> = () => {
  const { t } = useTranslation()
  return (
    <PageContainer>
      <PageTitle eyebrow={t("club.eyebrow")} title={t("club.title")} lead={t("club.lead")} />

      <StaticImage
        src="../../resources/images/club/membre-club.jpg"
        alt={t("club.photoAlt")}
        placeholder="blurred"
        className="rounded mb-5"
      />

      <h2 className="mb-4">{t("club.activities")}</h2>
      <Row className="g-4 mb-5">
        <Col md={4}>
          <InfoCard title={t("club.meetings")} action={<Link to="/reunions/">{t("club.meetingsLink")}</Link>}>
            <p>{t("club.meetingsText")}</p>
          </InfoCard>
        </Col>
        <Col md={4}>
          <InfoCard title={t("club.exhibitions")} action={<Link to="/expositions/">{t("club.exhibitionsLink")}</Link>}>
            <p>{t("club.exhibitionsText")}</p>
          </InfoCard>
        </Col>
        <Col md={4}>
          <InfoCard title={t("club.show")} action={<Link to="/notre_exposition/">{t("club.showLink")}</Link>}>
            <p>{t("club.showText")}</p>
          </InfoCard>
        </Col>
      </Row>

      <Row className="g-4">
        <Col sm={6}>
          <StaticImage
            src="../../resources/images/club/club01.jpg"
            alt={t("club.tableAlt")}
            placeholder="blurred"
            className="rounded h-100"
          />
        </Col>
        <Col sm={6}>
          <StaticImage
            src="../../resources/images/club/club02.jpg"
            alt={t("club.workshopAlt")}
            placeholder="blurred"
            className="rounded h-100"
          />
        </Col>
      </Row>
    </PageContainer>
  )
}

export default Page

export const query = graphql`
  query LeClub($language: String!) {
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
  return <Seo t={t} i18n={pageContext.i18n} title={t("club.eyebrow")} description={t("club.seoDescription")} pathname={location.pathname} />
}

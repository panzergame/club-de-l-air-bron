import * as React from "react"
import { graphql } from "gatsby"
import type { HeadFC, PageProps } from "gatsby"
import { Trans, useTranslation } from "gatsby-plugin-react-i18next"
import { Link } from "../components/lang"
import { Row, Col } from "react-bootstrap"
import Form from "react-bootstrap/Form"
import Button from "react-bootstrap/Button"
import PageContainer from "../components/page_container"
import PageTitle from "../components/page_title"
import InfoCard from "../components/info_card"
import Seo, { PageI18n } from "../components/seo"
import { headT, LocalesData } from "../components/head_t"
import { FACEBOOK_URL, MEETING_PLACE, formatAddress } from "../club"

const Page: React.FC<PageProps> = () => {
  const { t } = useTranslation()
  return (
    <PageContainer>
      <PageTitle eyebrow={t("contact.eyebrow")} title={t("contact.title")} lead={t("contact.lead")} />

      <Row className="g-5">
        <Col lg={7}>
          <Form method="post" action="https://formspree.io/f/xjkrjnqj" className="p-4 bg-white rounded shadow-sm">
            <Form.Group className="mb-3" controlId="contactEmail">
              <Form.Label className="fw-semibold">{t("contact.email")}</Form.Label>
              <Form.Control type="email" placeholder={t("contact.emailPlaceholder")} autoComplete="email" required name="email" />
            </Form.Group>

            <Form.Group className="mb-4" controlId="contactMessage">
              <Form.Label className="fw-semibold">{t("contact.message")}</Form.Label>
              <Form.Control as="textarea" rows={6} required name="message" />
            </Form.Group>
            <Button variant="primary" type="submit">
              {t("contact.send")}
            </Button>
          </Form>
        </Col>
        <Col lg={5}>
          <InfoCard title={t("contact.meetUs")} action={<Link to="/reunions/">{t("seeCalendar")}</Link>}>
            <p>{t("contact.meetUsText", { address: formatAddress(MEETING_PLACE) })}</p>
            <p><Trans i18nKey="contact.news" components={{ facebook: <a href={FACEBOOK_URL} /> }} /></p>
          </InfoCard>
        </Col>
      </Row>
    </PageContainer>
  )
}

export default Page

export const query = graphql`
  query Contact($language: String!) {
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
  return <Seo t={t} i18n={pageContext.i18n} title={t("contact.eyebrow")} description={t("contact.seoDescription")} pathname={location.pathname} />
}

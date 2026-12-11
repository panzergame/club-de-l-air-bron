import * as React from "react"
import type { HeadFC, PageProps } from "gatsby"
import { Link } from "gatsby"
import { Row, Col } from "react-bootstrap"
import Form from "react-bootstrap/Form"
import Button from "react-bootstrap/Button"
import PageContainer from "../components/page_container"
import PageTitle from "../components/page_title"
import InfoCard from "../components/info_card"
import Seo from "../components/seo"
import { FACEBOOK_URL, MEETING_PLACE, formatAddress } from "../club"

const Page: React.FC<PageProps> = () => (
  <PageContainer>
    <PageTitle eyebrow="Contact" title="Écrire au club" lead="Une question sur le club, une adhésion ou notre exposition ? Laissez-nous un message, nous vous répondrons par email." />

    <Row className="g-5">
      <Col lg={7}>
        <Form method="post" action="https://formspree.io/f/xjkrjnqj" className="p-4 bg-white rounded shadow-sm">
          <Form.Group className="mb-3" controlId="contactEmail">
            <Form.Label className="fw-semibold">Adresse email</Form.Label>
            <Form.Control type="email" placeholder="vous@exemple.fr" autoComplete="email" required name="email" />
          </Form.Group>

          <Form.Group className="mb-4" controlId="contactMessage">
            <Form.Label className="fw-semibold">Message</Form.Label>
            <Form.Control as="textarea" rows={6} required name="message" />
          </Form.Group>
          <Button variant="primary" type="submit">
            Envoyer
          </Button>
        </Form>
      </Col>
      <Col lg={5}>
        <InfoCard title="Nous rencontrer" action={<Link to="/reunions/">Voir le calendrier →</Link>}>
          <p>Le club se réunit un samedi sur deux au {formatAddress(MEETING_PLACE)}.</p>
          <p>Retrouvez aussi les nouvelles du club sur <a href={FACEBOOK_URL}>Facebook</a>.</p>
        </InfoCard>
      </Col>
    </Row>
  </PageContainer>
)

export default Page

export const Head: HeadFC = ({ location }) => (
  <Seo title="Contact" description="Contactez le Club de l'air Lyon-Bron, club de maquettisme à Bron : adhésion, exposition, questions." pathname={location.pathname} />
)

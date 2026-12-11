import * as React from "react"
import type { HeadFC, PageProps } from "gatsby"
import PageContainer from "../components/page_container"
import Seo from "../components/seo"
import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';

const Page: React.FC<PageProps> = () => {
  return (
    <PageContainer>
      <h1 className="h2">Contact</h1>

      <Form method="post" action="https://formspree.io/f/xjkrjnqj">
        <Form.Group className="mb-3" controlId="formBasicEmail">
          <Form.Label>Addresse email</Form.Label>
          <Form.Control type="email" placeholder="Entrez votre email" required name="email"/>
        </Form.Group>

        <Form.Group className="mb-3" controlId="formBasicPassword">
          <Form.Label>Message</Form.Label>
          <Form.Control as="textarea" rows={3} required name="message"/>
        </Form.Group>
        <Button variant="primary" type="submit">
          Envoyer
        </Button>
      </Form>
    </PageContainer>
  )
}

export default Page

export const Head: HeadFC = ({ location }) => (
  <Seo title="Contact" description="Contactez le Club de l'air Lyon-Bron, club de maquettisme à Bron : adhésion, exposition, questions." pathname={location.pathname} />
)

import * as React from "react"
import type { HeadFC, PageProps } from "gatsby"
import { Link } from "gatsby"
import PageContainer from "../components/page_container"
import Seo from "../components/seo"

const Page: React.FC<PageProps> = () => (
  <PageContainer>
    <div className="text-center py-5">
      <h1>Merci !</h1>
      <p className="fs-5">Votre message a bien été envoyé, nous vous répondrons rapidement.</p>
      <Link to="/" className="btn btn-primary mt-3">Retour à l'accueil</Link>
    </div>
  </PageContainer>
)

export default Page

export const Head: HeadFC = ({ location }) => (
  <Seo title="Message envoyé" pathname={location.pathname} noindex />
)

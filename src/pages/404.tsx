import * as React from "react"
import { Link, HeadFC, PageProps } from "gatsby"
import PageContainer from "../components/page_container"
import Seo from "../components/seo"

const NotFoundPage: React.FC<PageProps> = () => (
  <PageContainer>
    <div className="text-center py-5">
      <h1>Page introuvable</h1>
      <p className="fs-5">Cette page n'existe pas ou a été déplacée.</p>
      <div className="d-flex flex-wrap justify-content-center gap-3 mt-4">
        <Link to="/" className="btn btn-primary">Retour à l'accueil</Link>
        <Link to="/galeries/" className="btn btn-outline-primary">Voir les galeries</Link>
      </div>
    </div>
  </PageContainer>
)

export default NotFoundPage

export const Head: HeadFC = ({ location }) => (
  <Seo title="Page introuvable" pathname={location.pathname} noindex />
)

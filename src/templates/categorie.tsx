import * as React from "react"
import type { HeadFC, PageProps } from "gatsby"
import { Link } from "gatsby"
import Layout from "../components/layout"
import ContentCard from "../components/content_card"
import Seo from "../components/seo"
import {Row, Col} from "react-bootstrap"

const Page: React.FC<PageProps> = ({ pageContext }) => {
  return (
    <Layout>
	    <p><Link to="/galeries/">Galeries</Link> › <Link to={`/galeries/${pageContext.domaine.slug}/`}>{pageContext.domaine.title}</Link></p>
	    <h1 className="h2">{pageContext.domaine.title} { pageContext.echelle.title }</h1>

      <Row xs={1} sm={2} lg={3} className="g-4">
        {
          pageContext.articles.map(article => (
            <Col key={article.slug}>
              <ContentCard title={article.title} url={`/article/${article.slug}/`} image={article.image}/>
            </Col>
          ))
        }
      </Row>
    </Layout>
  )
}

export default Page

export const Head: HeadFC = ({ location, pageContext }) => {
  const { domaine, echelle } = pageContext as any
  return (
    <Seo
      title={`${domaine.title} au ${echelle.title}`}
      description={`${domaine.title} au ${echelle.title} : les maquettes réalisées par les membres du Club de l'air Lyon-Bron.`}
      pathname={location.pathname}
    />
  )
}

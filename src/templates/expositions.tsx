import * as React from "react"
import type { HeadFC, PageProps } from "gatsby"
import PageContainer from "../components/page_container"
import ContentCard from "../components/content_card"
import Seo from "../components/seo"
import {Row, Col} from "react-bootstrap"

const Page: React.FC<PageProps> = ({ pageContext }) => {
  return (
    <PageContainer>
      <h1 className="h2">Expositions</h1>
      <Row xs={1} sm={2} lg={3} className="g-4">
        {
          pageContext.expositions?.map(exposition => (
            <Col key={exposition.slug}>
              <ContentCard title={exposition.title} url={`/exposition/${exposition.slug}/`} image={exposition.image}/>
            </Col>
          ))
        }
      </Row>
    </PageContainer>
  )
}

export default Page

export const Head: HeadFC = ({ location }) => (
  <Seo title="Expositions" description="Les expositions de maquettes en France et à l'étranger auxquelles participe le Club de l'air Lyon-Bron." pathname={location.pathname} />
)

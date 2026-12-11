import * as React from "react"
import type { HeadFC, PageProps } from "gatsby"
import { Link } from "gatsby"
import { Row } from "react-bootstrap"
import PageContainer from "../components/page_container"
import Carousel from 'react-bootstrap/Carousel';
import { getImage, GatsbyImage, ImageDataLike, StaticImage } from "gatsby-plugin-image"
import Seo, { useSiteMetadata, absoluteUrl } from "../components/seo"
import { clubJsonLd } from "../club"
import logo from "../../resources/images/logo-club-fond-bleu.png"

const Page: React.FC<PageProps> = ({ pageContext }) => {
  return (
    <PageContainer>
      {/* Placeholder until the hero carries the page title. */}
      <h1 className="visually-hidden">Club de l'air Lyon-Bron – club de maquettisme à Bron</h1>
      <Carousel data-bs-theme="dark">
        <Carousel.Item>
          <Row className="justify-content-center" style={{height: "50vh"}}>
            <Link to="/notre_exposition" className="h-100">
              <StaticImage src="../../resources/images/expo/bron2026.jpg" alt="Affiche de l'exposition de maquettes de Bron" objectFit="contain" className="h-100" placeholder="none"/>
            </Link>
          </Row>
        </Carousel.Item>
          {
            pageContext.articles.map(article => {
              const image = getImage(article.image)
              
              return (
                <Carousel.Item key={article.slug}>
                  <Row className="justify-content-center mx-auto" style={{height: "50vh"}}>
                    <Link to={`/article/${article.slug}/`} className="h-100">
                      {article.title} par {article.auteur}
                      <GatsbyImage image={image} alt={article.title} objectFit="contain" className="h-100" placeholder="none"/>
                    </Link>
                  </Row>
                </Carousel.Item>
              )
            })
          }
      </Carousel>
    </PageContainer>
  )
}

export default Page

export const Head: HeadFC = ({ location }) => {
  const { siteUrl } = useSiteMetadata()
  return <Seo pathname={location.pathname} jsonLd={clubJsonLd(siteUrl, absoluteUrl(siteUrl, logo))} />
}

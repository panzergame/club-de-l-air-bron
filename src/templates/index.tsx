import * as React from "react"
import type { HeadFC, PageProps } from "gatsby"
import { Link } from "gatsby"
import { Row } from "react-bootstrap"
import Layout from "../components/layout"
import Carousel from 'react-bootstrap/Carousel';
import { getImage, GatsbyImage, ImageDataLike, StaticImage } from "gatsby-plugin-image"
import CarouselCard from "../components/carousel_card"

const Page: React.FC<PageProps> = ({ pageContext }) => {
  console.log(pageContext)
  return (
    <Layout>
      <Carousel data-bs-theme="dark">
        <Carousel.Item>
          <Row className="justify-content-center" style={{height: "50vh"}}>
            <Link to="/notre_exposition" className="h-100">
              <StaticImage src="../../resources/images/expo/bron2026.jpg" objectFit="contain" className="h-100" placeholder="none"/>
            </Link>
          </Row>
        </Carousel.Item>
          {
            pageContext.articles.map(article => {
              const image = getImage(article.image)
              
              return (
                <Carousel.Item>
                  <Row className="justify-content-center mx-auto" style={{height: "50vh"}}>
                    <Link to={`/article/${article.id}`} className="h-100">
                      {article.title} par {article.auteur}
                      <GatsbyImage image={image} alt={article.title} objectFit="contain" className="h-100" placeholder="none"/>
                    </Link>
                  </Row>
                </Carousel.Item>
              )
            })
          }
      </Carousel>
    </Layout>
  )
}

export default Page

export const Head: HeadFC = () => <title>Club de l'air Lyon-Bron</title>

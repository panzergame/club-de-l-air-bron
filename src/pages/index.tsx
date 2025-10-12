import * as React from "react"
import type { HeadFC, PageProps } from "gatsby"
import { Link } from "gatsby"
import Layout from "../components/layout"
import Carousel from 'react-bootstrap/Carousel';
import { StaticImage } from "gatsby-plugin-image"
import { Row } from "react-bootstrap"

const Page: React.FC<PageProps> = () => {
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
    </Carousel>
    </Layout>
  )
}

export default Page

export const Head: HeadFC = () => <title>Club de l'air Lyon-Bron</title>

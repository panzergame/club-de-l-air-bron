import * as React from 'react';
import {Container, Row, Col} from "react-bootstrap"
import Navbar from "../components/navbar"
import { StaticImage } from "gatsby-plugin-image"
import { Link, useStaticQuery, graphql } from 'gatsby'
import { header, footer } from './layout.module.css'
import { SocialIcon } from 'react-social-icons'
import { FACEBOOK_URL } from '../club'

type LayoutProps = {
  // Only the home page uses the site title as its <h1>; other pages give their own.
  isHome?: boolean
}

const Layout: React.FC = (props: PropsWithChildren<LayoutProps>) => {
	const data = useStaticQuery(graphql`
    query {
      site {
        siteMetadata {
          title
          description
        }
      }
    }
  `)

  return (
		<Container fluid className="d-flex flex-column min-vh-100">
			<Row className={`d-flex ${header}`}>
				<Col xs={3} className="d-flex h-100 px-0 my-auto justify-content-center" md={{ span: 2, offset: 2}}>
					<Link to="/">
						<StaticImage src="../../resources/images/logo-club-clair.png" alt="Logo du Club de l'air Lyon-Bron" objectFit="contain" placeholder="none"/>
					</Link>
				</Col>
				<Col xs={7} className="d-flex flex-column my-auto" md={7}>
					{props.isHome
						? <h1>{data.site.siteMetadata.title}</h1>
						: <p className="h1">{data.site.siteMetadata.title}</p>}
					<p className="h6">{data.site.siteMetadata.description}</p>
				</Col>
				<Col xs={2} md={12} className="d-flex flex-column px-0 my-auto">
					<Navbar className="mx-auto"/>
				</Col>
			</Row>
			<Container className="flex-grow-1 bg-light">
				<div className="my-3">{ props.children }</div>
			</Container>
			<Row className={`page-footer d-flex p-3 ${footer}`}>
				<SocialIcon url={FACEBOOK_URL} />
			</Row>
		</Container>
  )
}

export default Layout;

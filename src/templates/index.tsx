import * as React from "react"
import { graphql, Link } from "gatsby"
import type { HeadFC, PageProps } from "gatsby"
import { StaticImage, ImageDataLike } from "gatsby-plugin-image"
import { Container, Row, Col } from "react-bootstrap"
import Hero from "../components/hero"
import ContentCard, { CardGrid } from "../components/content_card"
import InfoCard from "../components/info_card"
import Seo, { useSiteMetadata, absoluteUrl } from "../components/seo"
import { useExpositionUpcoming } from "../components/use_exposition_upcoming"
import { clubJsonLd, EXPOSITION, MEETING_PLACE, FACEBOOK_URL, expositionTitle, expositionSchedule, expositionPriceText } from "../club"
import { DOMAINES } from "../domaines"
import logo from "../../resources/images/logo-club-fond-bleu.png"
import * as styles from "./index.module.css"

type HomeData = {
  latest: { nodes: { slug: string; titre: string; auteur?: string; couverture: { localFile: ImageDataLike }[] }[] }
  domaines: { nodes: { name: string; childImageSharp: ImageDataLike }[] }
}

const SectionHeading: React.FC<{ title: string; link?: { to: string; label: string } }> = ({ title, link }) => (
  <div className={styles.sectionHeading}>
    <h2 className="m-0">{title}</h2>
    {link && <Link to={link.to} className="fw-semibold text-decoration-none">{link.label} →</Link>}
  </div>
)

const Page: React.FC<PageProps<HomeData>> = ({ data }) => {
  const upcoming = useExpositionUpcoming()
  const domaineImage = (tag: string) => data.domaines.nodes.find((file) => file.name === tag)

  return (
    <>
      <Hero
        image={
          <StaticImage
            src="../../resources/images/expo/expo_panorama.jpg"
            alt=""
            loading="eager"
            placeholder="blurred"
            layout="fullWidth"
          />
        }
        eyebrow="Club de maquettisme à Bron"
        title={<>Club de l'air <span className="text-nowrap">Lyon-Bron</span></>}
        lead="Avions, blindés et voitures : des maquettistes et passionnés d'aviation qui se retrouvent un samedi sur deux depuis 1972."
        actions={
          <>
            <Link to="/galeries/" className="btn btn-light">Voir les galeries</Link>
            <Link to="/reunions/" className="btn btn-outline-light">Venir à une réunion</Link>
          </>
        }
      />

      <Container className="py-5">
        {upcoming && (
          <section className={styles.expo}>
            <Row className="g-4 align-items-center">
              <Col md={4} lg={3}>
                <Link to="/notre_exposition/">
                  <StaticImage src="../../resources/images/expo/bron2026.jpg" alt="Affiche de l'exposition de maquettes de Bron" placeholder="blurred" className={styles.poster} />
                </Link>
              </Col>
              <Col md={8} lg={9}>
                <p className={styles.expoEyebrow}>Notre exposition</p>
                <h2 className={styles.expoTitle}>{expositionTitle()}</h2>
                <p className="mb-1 fw-semibold">{expositionSchedule()}</p>
                <p className="mb-1">{EXPOSITION.venue.name}, {EXPOSITION.venue.streetAddress}, {EXPOSITION.venue.postalCode} {EXPOSITION.venue.addressLocality}</p>
                <p>{EXPOSITION.activities}. Entrée : {expositionPriceText()}.</p>
                <Link to="/notre_exposition/" className="btn btn-primary">Toutes les infos</Link>
              </Col>
            </Row>
          </section>
        )}

        <section className={styles.section}>
          <SectionHeading title="Dernières réalisations" link={{ to: "/galeries/", label: "Toutes les galeries" }} />
          <CardGrid three scrollOnPhones>
            {data.latest.nodes.map((article) => (
              <ContentCard
                key={article.slug}
                title={article.titre}
                subtitle={article.auteur ? `Par ${article.auteur}` : undefined}
                url={`/article/${article.slug}/`}
                image={article.couverture[0]?.localFile}
                ratio="4 / 3"
              />
            ))}
          </CardGrid>
        </section>

        <section className={styles.section}>
          <SectionHeading title="Les galeries" />
          <CardGrid three>
            {DOMAINES.map((domaine) => (
              <ContentCard
                key={domaine.tag}
                title={domaine.title}
                url={`/galeries/${domaine.slug}/`}
                image={domaineImage(domaine.tag)?.childImageSharp}
                fit="contain"
              />
            ))}
          </CardGrid>
        </section>

        <section className={styles.section}>
          <SectionHeading title="Infos pratiques" />
          <Row className="g-4">
            <Col md={4}>
              <InfoCard title="Réunions" action={<Link to="/reunions/">Voir le calendrier →</Link>}>
                <p>Un samedi sur deux, au local du club : {MEETING_PLACE.streetAddress}, {MEETING_PLACE.postalCode} {MEETING_PLACE.addressLocality}.</p>
              </InfoCard>
            </Col>
            <Col md={4}>
              <InfoCard title="Le club" action={<Link to="/le_club/">En savoir plus →</Link>}>
                <p>Créé en 1968, installé à Bron depuis 1972, avec un atelier permanent équipé d'un aérographe.</p>
              </InfoCard>
            </Col>
            <Col md={4}>
              <InfoCard title="Nous contacter" action={<Link to="/contact/">Écrire au club →</Link>}>
                <p>Une question, une envie de nous rejoindre ? Écrivez-nous ou suivez le club sur <a href={FACEBOOK_URL}>Facebook</a>.</p>
              </InfoCard>
            </Col>
          </Row>
        </section>
      </Container>
    </>
  )
}

export default Page

export const query = graphql`
  query Home {
    latest: allStrapiArticle(sort: { date: DESC }, limit: 3) {
      nodes {
        slug
        titre
        auteur
        couverture {
          localFile {
            childImageSharp {
              gatsbyImageData(width: 600, height: 450, placeholder: NONE)
            }
          }
        }
      }
    }
    domaines: allFile(filter: { relativeDirectory: { eq: "categories" }, extension: { eq: "png" } }) {
      nodes {
        name
        childImageSharp {
          gatsbyImageData(width: 600, placeholder: NONE, transformOptions: { fit: INSIDE })
        }
      }
    }
  }
`

export const Head: HeadFC = ({ location }) => {
  const { siteUrl } = useSiteMetadata()
  return <Seo pathname={location.pathname} jsonLd={clubJsonLd(siteUrl, absoluteUrl(siteUrl, logo))} />
}

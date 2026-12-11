import * as React from "react"
import { graphql } from "gatsby"
import type { HeadFC, PageProps } from "gatsby"
import { Trans, useTranslation } from "gatsby-plugin-react-i18next"
import { Link, useLang } from "../components/lang"
import { GatsbyImage, StaticImage, ImageDataLike } from "gatsby-plugin-image"
import { Container, Row, Col } from "react-bootstrap"
import Hero from "../components/hero"
import ContentCard, { ArticleCard, ArticleSummary, CardGrid } from "../components/content_card"
import SectionHeading from "../components/section_heading"
import InfoCard from "../components/info_card"
import Seo, { PageI18n, useSiteMetadata, absoluteUrl } from "../components/seo"
import { headT, LocalesData } from "../components/head_t"
import { useExposition } from "../components/use_exposition"
import { clubJsonLd, MEETING_PLACE, FACEBOOK_URL, formatAddress, expositionSchedule, expositionPriceText } from "../club"
import { DOMAINES } from "../domaines"
import logo from "../../resources/images/logo-club-fond-bleu.png"
import * as styles from "./index.module.css"

type HomeData = LocalesData & {
  latest: { nodes: ArticleSummary[] }
  domaines: { nodes: { name: string; childImageSharp: ImageDataLike }[] }
}

const Page: React.FC<PageProps<HomeData>> = ({ data }) => {
  const { t } = useTranslation()
  const lang = useLang()
  const { expo, poster, upcoming } = useExposition(lang)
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
        eyebrow={t("home.eyebrow")}
        title={<>Club de l'air <span className="text-nowrap">Lyon-Bron</span></>}
        lead={t("home.lead")}
        actions={
          <>
            <Link to="/galeries/" className="btn btn-light">{t("home.seeGalleries")}</Link>
            <Link to="/reunions/" className="btn btn-outline-light">{t("home.comeToMeeting")}</Link>
          </>
        }
      />

      <Container className="py-5">
        {expo && upcoming && (
          <section className={styles.expo}>
            <Row className="g-4 align-items-center">
              <Col md={4} lg={3}>
                {poster && (
                  <Link to="/notre_exposition/">
                    <GatsbyImage image={poster.image} alt={poster.alt ?? t("show.posterAlt", { name: expo.name })} className={styles.poster} />
                  </Link>
                )}
              </Col>
              <Col md={8} lg={9}>
                <p className="eyebrow">{t("home.ourShow")}</p>
                <h2 className={styles.expoTitle}>{expo.name}</h2>
                <p className="mb-1 fw-semibold">{expositionSchedule(expo, lang)}</p>
                <p className="mb-1">{expo.venue.name}, {formatAddress(expo.venue)}</p>
                <p>{expo.activities}. {t("home.admission", { prices: expositionPriceText(expo, lang) })}</p>
                <Link to="/notre_exposition/" className="btn btn-primary">{t("home.allInfo")}</Link>
              </Col>
            </Row>
          </section>
        )}

        <section className={styles.section}>
          <SectionHeading title={t("home.latest")} link={{ to: "/galeries/", label: t("home.allGalleries") }} />
          <CardGrid three scrollOnPhones>
            {data.latest.nodes.map((article) => (
              <ArticleCard key={article.slug} article={article} />
            ))}
          </CardGrid>
        </section>

        <section className={styles.section}>
          <SectionHeading title={t("home.galleries")} />
          <CardGrid three>
            {DOMAINES.map((domaine) => (
              <ContentCard
                key={domaine.tag}
                title={t(`domaines.${domaine.tag}`)}
                url={`/galeries/${domaine.slug}/`}
                image={domaineImage(domaine.tag)?.childImageSharp}
                fit="contain"
              />
            ))}
          </CardGrid>
        </section>

        <section className={styles.section}>
          <SectionHeading title={t("home.practical")} />
          <Row className="g-4">
            <Col md={4}>
              <InfoCard title={t("home.meetings")} action={<Link to="/reunions/">{t("seeCalendar")}</Link>}>
                <p>{t("home.meetingsText", { address: formatAddress(MEETING_PLACE) })}</p>
              </InfoCard>
            </Col>
            <Col md={4}>
              <InfoCard title={t("home.club")} action={<Link to="/le_club/">{t("home.learnMore")}</Link>}>
                <p>{t("home.clubText")}</p>
              </InfoCard>
            </Col>
            <Col md={4}>
              <InfoCard title={t("home.contact")} action={<Link to="/contact/">{t("home.writeToUs")}</Link>}>
                <p><Trans i18nKey="home.contactText" components={{ facebook: <a href={FACEBOOK_URL} /> }} /></p>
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
  query Home($language: String!) {
    latest: allStrapiArticle(sort: { date: DESC }, limit: 3) {
      nodes {
        documentId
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
    locales: allLocale(filter: { language: { eq: $language } }) {
      edges {
        node {
          ns
          data
          language
        }
      }
    }
  }
`

export const Head: HeadFC<HomeData, { i18n: PageI18n }> = ({ data, location, pageContext }) => {
  const t = headT(data)
  const { siteUrl } = useSiteMetadata()
  return <Seo t={t} i18n={pageContext.i18n} pathname={location.pathname} jsonLd={clubJsonLd(siteUrl, absoluteUrl(siteUrl, logo), t("seo.club"))} />
}

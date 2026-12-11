import * as React from "react"
import type { HeadFC, PageProps } from "gatsby"
import type { ImageDataLike } from "gatsby-plugin-image"
import PageContainer from "../components/page_container"
import PageTitle from "../components/page_title"
import ContentCard, { CardGrid } from "../components/content_card"
import Seo from "../components/seo"

type Domaine = { title: string; tag: string; slug: string; image: ImageDataLike }

const Page: React.FC<PageProps<object, Domaine[]>> = ({ pageContext }) => (
  <PageContainer>
    <PageTitle title="Galeries" lead="Avions, blindés et voitures réalisés par les membres, classés par échelle." />
    <CardGrid>
      {Object.values(pageContext).map((domaine) => (
        <ContentCard key={domaine.tag} title={domaine.title} url={`/galeries/${domaine.slug}/`} image={domaine.image} fit="contain" />
      ))}
    </CardGrid>
  </PageContainer>
)

export default Page

export const Head: HeadFC = ({ location }) => (
  <Seo title="Galeries de maquettes" description="Les maquettes des membres du Club de l'air Lyon-Bron : avions, blindés et voitures, classés par échelle." pathname={location.pathname} />
)

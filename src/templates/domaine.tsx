import * as React from "react"
import type { HeadFC, PageProps } from "gatsby"
import type { ImageDataLike } from "gatsby-plugin-image"
import PageContainer from "../components/page_container"
import PageTitle from "../components/page_title"
import ContentCard, { CardGrid } from "../components/content_card"
import Seo, { useSiteMetadata } from "../components/seo"
import Breadcrumb, { breadcrumbJsonLd, Crumb } from "../components/breadcrumb"

type DomaineContext = {
  domaine: { title: string; slug: string }
  echelles: { title: string; tag: string; image?: ImageDataLike; count: number }[]
  breadcrumb: Crumb[]
}

const maquettes = (count: number) => `${count} maquette${count > 1 ? "s" : ""}`

const Page: React.FC<PageProps<object, DomaineContext>> = ({ pageContext }) => {
  const { domaine, echelles, breadcrumb } = pageContext

  return (
    <PageContainer>
      <Breadcrumb items={breadcrumb} />
      <PageTitle eyebrow="Galerie" title={domaine.title} />
      <CardGrid twoOnPhones>
        {echelles.map((echelle) => (
          <ContentCard
            key={echelle.tag}
            title={echelle.title}
            subtitle={maquettes(echelle.count)}
            url={`/galeries/${domaine.slug}/${echelle.tag}/`}
            image={echelle.image}
            ratio="1 / 1"
          />
        ))}
      </CardGrid>
    </PageContainer>
  )
}

export default Page

export const Head: HeadFC<object, DomaineContext> = ({ location, pageContext }) => {
  const { siteUrl } = useSiteMetadata()
  const { domaine, breadcrumb } = pageContext
  return (
    <Seo
      title={`Galerie ${domaine.title}`}
      description={`${domaine.title} : les maquettes réalisées par les membres du Club de l'air Lyon-Bron, classées par échelle.`}
      pathname={location.pathname}
      jsonLd={breadcrumbJsonLd(siteUrl, breadcrumb)}
    />
  )
}

import * as React from "react"
import { graphql } from "gatsby"
import type { HeadFC, PageProps } from "gatsby"
import type { ImageDataLike } from "gatsby-plugin-image"
import PageContainer from "../components/page_container"
import PageTitle from "../components/page_title"
import ContentCard, { CardGrid } from "../components/content_card"
import Seo from "../components/seo"

type Exposition = {
  slug: string
  titre: string
  lieu?: string
  date?: string
  year?: string
  couverture: { localFile: ImageDataLike }[]
}

type ExpositionsData = { allStrapiExposition: { nodes: Exposition[] } }

const subtitle = (exposition: Exposition) => [exposition.date, exposition.lieu].filter(Boolean).join(" · ")

// Nodes arrive newest first, so years come out in descending order.
const byYear = (expositions: Exposition[]) => {
  const groups = new Map<string, Exposition[]>()
  for (const exposition of expositions) {
    const year = exposition.year ?? "Autres"
    groups.set(year, [...(groups.get(year) ?? []), exposition])
  }
  return [...groups.entries()]
}

const Page: React.FC<PageProps<ExpositionsData>> = ({ data }) => (
  <PageContainer>
    <PageTitle
      eyebrow="Expositions"
      title="Le club en exposition"
      lead="Les expositions de maquettes en France et à l'étranger auxquelles participent les membres du club."
    />
    {byYear(data.allStrapiExposition.nodes).map(([year, expositions]) => (
      <section key={year} className="mb-5">
        <h2 className="mb-4">{year}</h2>
        <CardGrid twoOnPhones>
          {expositions.map((exposition) => (
            <ContentCard
              key={exposition.slug}
              title={exposition.titre}
              subtitle={subtitle(exposition)}
              url={`/exposition/${exposition.slug}/`}
              image={exposition.couverture[0]?.localFile}
              ratio="3 / 4"
            />
          ))}
        </CardGrid>
      </section>
    ))}
  </PageContainer>
)

export default Page

export const query = graphql`
  query ExpositionsList {
    allStrapiExposition(sort: { date: DESC }) {
      nodes {
        slug
        titre
        lieu
        date(formatString: "D MMMM YYYY", locale: "fr")
        year: date(formatString: "YYYY")
        couverture {
          localFile {
            childImageSharp {
              gatsbyImageData(width: 400, height: 534, placeholder: NONE)
            }
          }
        }
      }
    }
  }
`

export const Head: HeadFC = ({ location }) => (
  <Seo title="Expositions" description="Les expositions de maquettes en France et à l'étranger auxquelles participe le Club de l'air Lyon-Bron." pathname={location.pathname} />
)

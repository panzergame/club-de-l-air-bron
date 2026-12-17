import { useEffect, useState } from "react"
import { graphql, useStaticQuery } from "gatsby"
import { getImage, IGatsbyImageData, ImageDataLike } from "gatsby-plugin-image"
import { Exposition, ExpositionTranslation, StrapiExposition, isExpositionUpcoming, isFullyTranslated, toExposition } from "../club"
import type { Lang } from "../i18n"

type ExpositionQuery = {
  site: { buildTime: string }
  strapiNotreExposition: (StrapiExposition & {
    affiche: { alternativeText?: string; localFile: ImageDataLike & { publicURL: string } }
  }) | null
  translations: { nodes: ExpositionTranslation[] }
}

type ExpositionData = {
  // Null until an edition is published in Strapi.
  expo: Exposition | null
  // `alt` is the French text set in Strapi: callers write their own otherwise.
  poster?: { image: IGatsbyImageData; alt?: string; url: string }
  // Whether the built HTML shows the show: what search engines read.
  upcomingAtBuild: boolean
  // Same, then corrected with the visitor's clock once the page is running.
  upcoming: boolean
  // On English pages: false when at least one text is missing in English and shown in French.
  translated: boolean
}

export const useExposition = (lang: Lang): ExpositionData => {
  const { site, strapiNotreExposition: node, translations } = useStaticQuery<ExpositionQuery>(graphql`
    query NotreExposition {
      site {
        buildTime
      }
      strapiNotreExposition {
        titre
        activites
        jours {
          debut
          fin
        }
        lieu {
          nom
          adresse
          codePostal
          ville
          latitude
          longitude
        }
        tarifs {
          nom
          prix
        }
        affiche {
          alternativeText
          localFile {
            publicURL
            childImageSharp {
              gatsbyImageData(width: 600, placeholder: BLURRED)
            }
          }
        }
      }
      translations: allStrapiTranslation(filter: { kind: { eq: "notre-exposition" } }) {
        nodes {
          titre
          activites
          tarifs {
            nom
            prix
          }
        }
      }
    }
  `)
  const translation = lang === "en" ? translations.nodes[0] : undefined
  const expo = node ? toExposition(node, translation) : null
  const image = node ? getImage(node.affiche.localFile) : undefined
  // The alternative text set in Strapi is French and shared by both languages.
  const alt = lang === "fr" ? node?.affiche.alternativeText || undefined : undefined
  const poster = node && image ? { image, alt, url: node.affiche.localFile.publicURL } : undefined

  // The first render must match the HTML built on the server, so it uses the build date; the
  // visitor's clock only takes over after hydration, which hides a show that ended since the build.
  const upcomingAtBuild = expo !== null && isExpositionUpcoming(expo, new Date(site.buildTime))
  const [upcoming, setUpcoming] = useState(upcomingAtBuild)

  useEffect(() => {
    setUpcoming(expo !== null && isExpositionUpcoming(expo, new Date()))
  }, [])

  return { expo, poster, upcomingAtBuild, upcoming, translated: node !== null && isFullyTranslated(node, translation) }
}

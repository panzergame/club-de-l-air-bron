import { useEffect, useState } from "react"
import { graphql, useStaticQuery } from "gatsby"
import { getImage, IGatsbyImageData, ImageDataLike } from "gatsby-plugin-image"
import { Exposition, StrapiExposition, isExpositionUpcoming, toExposition } from "../club"

type ExpositionQuery = {
  site: { buildTime: string }
  strapiNotreExposition: (StrapiExposition & {
    affiche: { alternativeText?: string; localFile: ImageDataLike & { publicURL: string } }
  }) | null
}

type ExpositionData = {
  // Null until an edition is published in Strapi.
  expo: Exposition | null
  poster?: { image: IGatsbyImageData; alt: string; url: string }
  // Whether the built HTML shows the show: what search engines read.
  upcomingAtBuild: boolean
  // Same, then corrected with the visitor's clock once the page is running.
  upcoming: boolean
}

export const useExposition = (): ExpositionData => {
  const { site, strapiNotreExposition: node } = useStaticQuery<ExpositionQuery>(graphql`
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
    }
  `)
  const expo = node ? toExposition(node) : null
  const image = node ? getImage(node.affiche.localFile) : undefined
  const poster = node && image
    ? { image, alt: node.affiche.alternativeText || `Affiche de l'exposition ${node.titre}`, url: node.affiche.localFile.publicURL }
    : undefined

  // The first render must match the HTML built on the server, so it uses the build date; the
  // visitor's clock only takes over after hydration, which hides a show that ended since the build.
  const upcomingAtBuild = expo !== null && isExpositionUpcoming(expo, new Date(site.buildTime))
  const [upcoming, setUpcoming] = useState(upcomingAtBuild)

  useEffect(() => {
    setUpcoming(expo !== null && isExpositionUpcoming(expo, new Date()))
  }, [])

  return { expo, poster, upcomingAtBuild, upcoming }
}

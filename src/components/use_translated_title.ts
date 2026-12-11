import { graphql, useStaticQuery } from "gatsby"
import { useLang } from "./lang"

type TitlesQuery = { allStrapiTranslation: { nodes: { kind: string; translatedId: string; titre: string }[] } }

// Cards list entries through page queries that only reach the French nodes: this puts the
// English title over the French one when there is one.
export const useTranslatedTitle = (kind: "article" | "exposition") => {
  const lang = useLang()
  const { allStrapiTranslation } = useStaticQuery<TitlesQuery>(graphql`
    query TranslatedTitles {
      allStrapiTranslation {
        nodes {
          kind
          translatedId
          titre
        }
      }
    }
  `)
  return (documentId: string, titre: string) =>
    lang === "fr"
      ? titre
      : allStrapiTranslation.nodes.find((node) => node.kind === kind && node.translatedId === documentId)?.titre ?? titre
}

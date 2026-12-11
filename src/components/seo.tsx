import * as React from "react"
import { graphql, useStaticQuery } from "gatsby"
import defaultImage from "../../resources/images/club/membre-club.jpg"
import type { TFunction } from "i18next"
import { LANGS, OG_LOCALE, asLang, localizedPath } from "../i18n"

// What gatsby-plugin-react-i18next puts in every page context.
export type PageI18n = { language: string; originalPath: string }

type SeoProps = {
  // From headT: Head components are outside the plugin's provider.
  t: TFunction
  i18n: PageI18n
  title?: string
  description?: string
  pathname: string
  image?: string
  type?: "website" | "article"
  noindex?: boolean
  jsonLd?: object | object[]
}

const DESCRIPTION_LENGTH = 155

export const useSiteMetadata = () =>
  useStaticQuery<{ site: { siteMetadata: { title: string; siteUrl: string } } }>(graphql`
    query SeoSiteMetadata {
      site {
        siteMetadata {
          title
          siteUrl
        }
      }
    }
  `).site.siteMetadata

export const absoluteUrl = (siteUrl: string, path: string) => new URL(path, siteUrl).toString()

// Plain-text start of a Strapi markdown body. Articles made by the wizard are often only
// images, so callers keep a written fallback for when nothing is left.
export const excerpt = (markdown: string | undefined, fallback: string) => {
  const text = (markdown ?? "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/[#*_>`~|]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
  if (text.length < 40) {
    return fallback
  }
  if (text.length <= DESCRIPTION_LENGTH) {
    return text
  }
  const cut = text.slice(0, DESCRIPTION_LENGTH)
  return cut.slice(0, cut.lastIndexOf(" ")) + "…"
}

const Seo: React.FC<SeoProps> = ({ t, i18n, title, description, pathname, image, type = "website", noindex, jsonLd }) => {
  const site = useSiteMetadata()
  const lang = asLang(i18n.language)
  const fullTitle = title ? `${title} – ${site.title}` : `${site.title} – ${t("seo.titleSuffix")}`
  const desc = description ?? t("seo.description")
  const url = absoluteUrl(site.siteUrl, pathname)
  const imageUrl = absoluteUrl(site.siteUrl, image ?? defaultImage)

  return (
    <>
      <html lang={lang} />
      <title>{fullTitle}</title>
      <meta name="description" content={desc} />
      <link rel="canonical" href={url} />
      {noindex && <meta name="robots" content="noindex" />}
      {/* Every page exists in both languages; French, unprefixed, also serves visitors with neither. */}
      {LANGS.map((other) => (
        <link key={other} rel="alternate" hrefLang={other} href={absoluteUrl(site.siteUrl, localizedPath(other, i18n.originalPath))} />
      ))}
      <link rel="alternate" hrefLang="x-default" href={absoluteUrl(site.siteUrl, i18n.originalPath)} />
      <meta property="og:site_name" content={site.title} />
      <meta property="og:locale" content={OG_LOCALE[lang]} />
      {LANGS.filter((other) => other !== lang).map((other) => (
        <meta key={other} property="og:locale:alternate" content={OG_LOCALE[other]} />
      ))}
      <meta property="og:type" content={type} />
      <meta property="og:title" content={title ?? site.title} />
      <meta property="og:description" content={desc} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={imageUrl} />
      <meta name="twitter:card" content="summary_large_image" />
      {jsonLd && (
        <script
          type="application/ld+json"
          // As children React would HTML-escape the quotes; "<" is escaped so content can't close the tag.
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(Array.isArray(jsonLd) ? jsonLd.map(withContext) : withContext(jsonLd)).replace(/</g, "\\u003c"),
          }}
        />
      )}
    </>
  )
}

const withContext = (data: object) => ({ "@context": "https://schema.org", ...data })

export default Seo

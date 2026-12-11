// Languages of the site and their formats. The interface strings live in locales/<lang>/,
// loaded by gatsby-plugin-react-i18next.

export type Lang = "fr" | "en"

export const LANGS: Lang[] = ["fr", "en"]

// French is the language content is written in: its pages keep unprefixed URLs, English ones
// are under /en/ and fall back to the French text.
export const DEFAULT_LANG: Lang = "fr"

export const asLang = (language: string): Lang => (language === "en" ? "en" : "fr")

// `path` as pages and links write it, without any language.
export const localizedPath = (lang: Lang, path: string) => (lang === DEFAULT_LANG ? path : `/${lang}${path}`)

export const INTL_LOCALE: Record<Lang, string> = { fr: "fr-FR", en: "en-GB" }

export const OG_LOCALE: Record<Lang, string> = { fr: "fr_FR", en: "en_GB" }

export const LANG_NAMES: Record<Lang, string> = { fr: "Français", en: "English" }

const PARIS = { timeZone: "Europe/Paris" } as const

// e.g. "15 janvier 2024" / "15 January 2024"
export const formatDate = (iso: string, lang: Lang) =>
  new Date(iso).toLocaleDateString(INTL_LOCALE[lang], { ...PARIS, day: "numeric", month: "long", year: "numeric" })

export const yearOf = (iso: string) => new Date(iso).toLocaleDateString("fr-FR", { ...PARIS, year: "numeric" })

// The English texts of a Strapi entry, as nodes/articles.tsx puts them in the page context.
export type EntryTranslation = { titre: string; content: string | null } | null

// What English readers are told about a member-written text: none on French pages.
export type Notice = "translated" | "original" | null

// The entry in `lang`: its English texts when it has some, else the French ones.
export const localizeEntry = <T extends { titre: string; content: any; translation: EntryTranslation }>(entry: T, lang: Lang) => {
  if (lang === "fr") {
    return { ...entry, notice: null as Notice }
  }
  const translation = entry.translation
  if (!translation) {
    return { ...entry, notice: "original" as Notice }
  }
  return {
    ...entry,
    titre: translation.titre,
    // The markdown keeps the French image URLs, so the French entry's medias still match it.
    content: translation.content
      ? { ...entry.content, data: { childMarkdownRemark: { rawMarkdownBody: translation.content } } }
      : entry.content,
    notice: "translated" as Notice,
  }
}

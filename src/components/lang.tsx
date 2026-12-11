import * as React from "react"
import { Link as I18nLink, useI18next } from "gatsby-plugin-react-i18next"
import { asLang } from "../i18n"

export const useLang = () => asLang(useI18next().language)

type LinkProps = React.AnchorHTMLAttributes<HTMLAnchorElement> & {
  // Path without language: the link goes to it in the page's language, or in `language`.
  to: string
  language?: string
}

// The plugin's Link, retyped: its declared props pick from an older @types/react and demand
// attributes such as onResize that no anchor needs.
export const Link = I18nLink as unknown as React.FC<LinkProps>

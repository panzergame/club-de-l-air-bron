import * as React from "react"
import type { GatsbyBrowser, GatsbySSR } from "gatsby"
import Layout from "./components/layout"

// Applied through the local site-layout plugin, listed before gatsby-plugin-react-i18next:
// plugins wrap pages in list order, so the layout ends up inside the plugin's I18nextProvider,
// which the site's own gatsby-browser would wrap from outside.
// Shared by gatsby-browser and gatsby-ssr: both must render the same tree or hydration fails.
export const wrapPageElement: GatsbyBrowser["wrapPageElement"] & GatsbySSR["wrapPageElement"] = ({ element, props }) => (
  <Layout pathname={props.location.pathname}>{element}</Layout>
)

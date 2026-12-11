import * as React from "react"
import type { GatsbyBrowser, GatsbySSR } from "gatsby"
import Layout from "./components/layout"

// Shared by gatsby-browser and gatsby-ssr: both must render the same tree or hydration fails.
export const wrapPageElement: GatsbyBrowser["wrapPageElement"] & GatsbySSR["wrapPageElement"] = ({ element, props }) => (
  <Layout pathname={props.location.pathname}>{element}</Layout>
)

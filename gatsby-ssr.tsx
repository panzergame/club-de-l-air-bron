import * as React from "react"
import type { GatsbySSR } from "gatsby"

export { wrapPageElement } from "./src/wrap_page_element"

// The tracker posts to /api/track on the origin it is loaded from, so no data-host-url.
export const onRenderBody: GatsbySSR["onRenderBody"] = ({ setHeadComponents, setHtmlAttributes }) => {
  setHtmlAttributes({ lang: "fr" })
  setHeadComponents([
    <script
      key="muon"
      defer
      src="https://stats.clubdelair.fr/tracker.js"
      data-website-id="8e66fbd8-e10d-4075-acbc-a34b865d1c50"
      data-do-not-track="true"
    />,
  ])
}

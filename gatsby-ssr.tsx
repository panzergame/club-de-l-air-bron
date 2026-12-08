import * as React from "react"
import type { GatsbySSR } from "gatsby"

// Served first-party by nginx (/m.js, /m/api/*) and proxied to Muon, so ad-blockers
// and the missing stats.clubdelair.fr DNS record don't matter.
export const onRenderBody: GatsbySSR["onRenderBody"] = ({ setHeadComponents }) => {
  setHeadComponents([
    <script
      key="muon"
      defer
      src="/m.js"
      data-website-id="8e66fbd8-e10d-4075-acbc-a34b865d1c50"
      data-host-url="https://clubdelair.fr/m"
      data-do-not-track="true"
    />,
  ])
}

import { useEffect, useState } from "react"
import { graphql, useStaticQuery } from "gatsby"
import { isExpositionUpcoming } from "../club"

// The first render must match the HTML built on the server, so it uses the build date; the
// visitor's clock only takes over after hydration, which hides a show that ended since the build.
export const useExpositionUpcoming = () => {
  const { site } = useStaticQuery<{ site: { buildTime: string } }>(graphql`
    query ExpositionBuildTime {
      site {
        buildTime
      }
    }
  `)
  const [upcoming, setUpcoming] = useState(() => isExpositionUpcoming(new Date(site.buildTime)))

  useEffect(() => {
    setUpcoming(isExpositionUpcoming(new Date()))
  }, [])

  return upcoming
}

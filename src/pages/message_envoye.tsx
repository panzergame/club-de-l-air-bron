import * as React from "react"
import type { HeadFC, PageProps } from "gatsby"
import PageContainer from "../components/page_container"
import Seo from "../components/seo"

const Page: React.FC<PageProps> = () => {
  return (
    <PageContainer>
      <div className="text-center">
        <h3>Merci !</h3>
        <p>Votre message a bien été envoyé.</p>
      </div>
    </PageContainer>
  )
}

export default Page

export const Head: HeadFC = ({ location }) => (
  <Seo title="Message envoyé" pathname={location.pathname} noindex />
)

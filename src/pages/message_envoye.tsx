import * as React from "react"
import { graphql } from "gatsby"
import type { HeadFC, PageProps } from "gatsby"
import { useTranslation } from "gatsby-plugin-react-i18next"
import { Link } from "../components/lang"
import PageContainer from "../components/page_container"
import Seo, { PageI18n } from "../components/seo"
import { headT, LocalesData } from "../components/head_t"

const Page: React.FC<PageProps> = () => {
  const { t } = useTranslation()
  return (
    <PageContainer>
      <div className="text-center py-5">
        <h1>{t("sent.title")}</h1>
        <p className="fs-5">{t("sent.text")}</p>
        <Link to="/" className="btn btn-primary mt-3">{t("sent.back")}</Link>
      </div>
    </PageContainer>
  )
}

export default Page

export const query = graphql`
  query MessageEnvoye($language: String!) {
    locales: allLocale(filter: { language: { eq: $language } }) {
      edges {
        node {
          ns
          data
          language
        }
      }
    }
  }
`

export const Head: HeadFC<LocalesData, { i18n: PageI18n }> = ({ data, location, pageContext }) => {
  const t = headT(data)
  return <Seo t={t} i18n={pageContext.i18n} title={t("sent.seoTitle")} pathname={location.pathname} noindex />
}

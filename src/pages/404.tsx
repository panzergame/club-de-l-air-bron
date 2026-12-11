import * as React from "react"
import { graphql, HeadFC, PageProps } from "gatsby"
import { useTranslation } from "gatsby-plugin-react-i18next"
import { Link } from "../components/lang"
import PageContainer from "../components/page_container"
import Seo, { PageI18n } from "../components/seo"
import { headT, LocalesData } from "../components/head_t"

const NotFoundPage: React.FC<PageProps> = () => {
  const { t } = useTranslation()
  return (
    <PageContainer>
      <div className="text-center py-5">
        <h1>{t("notFound.title")}</h1>
        <p className="fs-5">{t("notFound.text")}</p>
        <div className="d-flex flex-wrap justify-content-center gap-3 mt-4">
          <Link to="/" className="btn btn-primary">{t("notFound.back")}</Link>
          <Link to="/galeries/" className="btn btn-outline-primary">{t("notFound.galleries")}</Link>
        </div>
      </div>
    </PageContainer>
  )
}

export default NotFoundPage

export const query = graphql`
  query NotFound($language: String!) {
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
  return <Seo t={t} i18n={pageContext.i18n} title={t("notFound.title")} pathname={location.pathname} noindex />
}

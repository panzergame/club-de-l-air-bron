import * as React from "react"
import { useTranslation } from "gatsby-plugin-react-i18next"
import Header from "./header"
import Footer from "./footer"

// Mounted once around every page by wrapPageElement, so the header keeps its state between pages.
// Pages set their own width: full-bleed sections, or PageContainer for the usual column.
const Layout: React.FC<React.PropsWithChildren<{ pathname: string }>> = ({ pathname, children }) => {
  const { t } = useTranslation()
  return (
    <div className="d-flex flex-column min-vh-100">
      <a href="#contenu" className="visually-hidden-focusable position-absolute top-0 start-0 m-2 p-2 bg-white z-3">
        {t("skipToContent")}
      </a>
      <Header pathname={pathname} />
      <main id="contenu" tabIndex={-1} className="flex-grow-1">
        {children}
      </main>
      <Footer />
    </div>
  )
}

export default Layout

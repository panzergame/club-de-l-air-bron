import * as React from "react"
import { graphql } from "gatsby"
import type { HeadFC, PageProps } from "gatsby"
import { useTranslation } from "gatsby-plugin-react-i18next"
import { GatsbyImage, getImage, ImageDataLike } from "gatsby-plugin-image"
import PageContainer from "../components/page_container"
import Mardown from "../components/mardown"
import { ArticleCard, ArticleSummary, CardGrid } from "../components/content_card"
import SectionHeading from "../components/section_heading"
import TranslationNotice from "../components/translation_notice"
import Seo, { PageI18n, useSiteMetadata, absoluteUrl, excerpt } from "../components/seo"
import Breadcrumb, { breadcrumbJsonLd, Crumb, withCurrentTitle } from "../components/breadcrumb"
import { headT, LocalesData } from "../components/head_t"
import { useLang } from "../components/lang"
import { asLang, formatDate, localizeEntry } from "../i18n"
import * as styles from "./article.module.css"

type ArticleData = LocalesData & {
  cover: { couverture: { localFile: ImageDataLike }[] } | null
  related: { nodes: ArticleSummary[] }
}

const Page: React.FC<PageProps<ArticleData, any>> = ({ data, pageContext }) => {
  const { t } = useTranslation()
  const lang = useLang()
  const article = localizeEntry(pageContext, lang)
  const breadcrumb: Crumb[] = withCurrentTitle(article.breadcrumb, article.titre)
  const cover = getImage(data.cover?.couverture?.[0]?.localFile ?? null)
  // The crumb before the article is its scale page, when the article has one.
  const galleryCrumb = breadcrumb.length > 2 ? breadcrumb[breadcrumb.length - 2] : undefined
  const date = formatDate(article.isoDate, lang)

  return (
    <PageContainer>
      <Breadcrumb items={breadcrumb} />
      <h1 className="m-0">{article.titre}</h1>
      <div className={styles.meta}>
        {article.domaine && <span className={styles.tag}>{t(`domaines.${article.domaine}`)}</span>}
        {article.echelle && <span className={styles.tag}>{article.echelle}</span>}
        <span className={styles.byline}>
          {article.auteur ? t("article.bylineAuthor", { author: article.auteur, date }) : t("article.byline", { date })}
        </span>
      </div>
      <TranslationNotice notice={article.notice} subject="article" path={`/article/${article.slug}/`} />

      {cover && <GatsbyImage image={cover} alt={article.titre} className={styles.cover} objectFit="contain" />}

      <div className={styles.content} lang={article.notice === "original" ? "fr" : undefined}>
        <Mardown content={article.content} />
      </div>

      {data.related.nodes.length > 0 && (
        <section className={styles.related}>
          <SectionHeading
            title={t("article.sameGallery")}
            link={galleryCrumb && { to: galleryCrumb.url, label: t("article.wholeGallery") }}
          />
          <CardGrid twoOnPhones>
            {data.related.nodes.map((related) => (
              <ArticleCard key={related.slug} article={related} ratio="1 / 1" />
            ))}
          </CardGrid>
        </section>
      )}
    </PageContainer>
  )
}

export default Page

export const query = graphql`
  query ArticleExtras($slug: String!, $domaine: String, $echelle: String, $language: String!) {
    cover: strapiArticle(slug: { eq: $slug }) {
      couverture {
        localFile {
          childImageSharp {
            gatsbyImageData(width: 640, placeholder: BLURRED)
          }
        }
      }
    }
    related: allStrapiArticle(
      filter: { domaine: { eq: $domaine }, echelle: { eq: $echelle }, slug: { ne: $slug } }
      sort: { date: DESC }
      limit: 3
    ) {
      nodes {
        documentId
        slug
        titre
        auteur
        couverture {
          localFile {
            childImageSharp {
              gatsbyImageData(width: 400, height: 400, placeholder: NONE)
            }
          }
        }
      }
    }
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

export const Head: HeadFC<ArticleData, any> = ({ data, location, pageContext }) => {
  const t = headT(data)
  const { siteUrl } = useSiteMetadata()
  const i18n: PageI18n = pageContext.i18n
  const lang = asLang(i18n.language)
  const article = localizeEntry(pageContext, lang)
  const description = excerpt(
    article.content?.data?.childMarkdownRemark?.rawMarkdownBody,
    t("article.seoFallback", { of: article.domaineOf ?? "", titre: article.titre, echelle: article.echelle, auteur: article.auteur }).replace(/\s+/g, " ")
  )
  const image = article.couverture?.[0]?.localFile?.childImageSharp?.resize?.src
  return (
    <Seo
      t={t}
      i18n={i18n}
      title={article.titre}
      description={description}
      pathname={location.pathname}
      image={image}
      type="article"
      jsonLd={[{
        "@type": "Article",
        headline: article.titre,
        description,
        datePublished: article.isoDate,
        inLanguage: article.notice === "original" ? "fr" : lang,
        author: { "@type": "Person", name: article.auteur },
        publisher: { "@type": "SportsClub", name: "Club de l'air Lyon-Bron", url: `${siteUrl}/` },
        mainEntityOfPage: absoluteUrl(siteUrl, location.pathname),
        ...(image && { image: [absoluteUrl(siteUrl, image)] }),
      }, breadcrumbJsonLd(siteUrl, lang, t, withCurrentTitle(article.breadcrumb, article.titre))]}
    />
  )
}

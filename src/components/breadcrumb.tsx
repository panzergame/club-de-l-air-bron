import * as React from 'react';
import { Breadcrumb as BsBreadcrumb } from "react-bootstrap"
import { useTranslation } from "gatsby-plugin-react-i18next"
import { Link } from "./lang"
import type { TFunction } from "i18next"
import { absoluteUrl } from "./seo"
import { Lang, localizedPath } from "../i18n"

// Built once per page in gatsby-node, for every language: `key` names the translated title,
// `title` is a name that stays as is (a scale, an entry). `url` has no language.
export type Crumb = { title?: string, key?: string, url: string }

const crumbTitle = (t: TFunction, crumb: Crumb) => (crumb.key ? t(crumb.key) : crumb.title ?? "")

// The last item is the current page.
const Breadcrumb: React.FC<{ items: Crumb[] }> = ({ items }) => {
  const { t } = useTranslation()
  return (
    <BsBreadcrumb>
      {
        items.map((item, index) => index === items.length - 1
          ? <BsBreadcrumb.Item key={item.url} active>{crumbTitle(t, item)}</BsBreadcrumb.Item>
          : <BsBreadcrumb.Item key={item.url} linkAs={Link} linkProps={{ to: item.url }}>{crumbTitle(t, item)}</BsBreadcrumb.Item>
        )
      }
    </BsBreadcrumb>
  )
}

export const breadcrumbJsonLd = (siteUrl: string, lang: Lang, t: TFunction, items: Crumb[]) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map((item, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: crumbTitle(t, item),
    item: absoluteUrl(siteUrl, localizedPath(lang, item.url)),
  })),
})

// The trail with its last crumb, the entry itself, titled in the page's language.
export const withCurrentTitle = (items: Crumb[], title: string) => [...items.slice(0, -1), { ...items[items.length - 1], title }]

export default Breadcrumb

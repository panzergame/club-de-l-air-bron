import * as React from 'react';
import { Breadcrumb as BsBreadcrumb } from "react-bootstrap"
import { Link } from 'gatsby'
import { absoluteUrl } from "./seo"

export type Crumb = { title: string, url: string }

// The last item is the current page.
const Breadcrumb: React.FC<{ items: Crumb[] }> = ({ items }) => (
  <BsBreadcrumb>
    {
      items.map((item, index) => index === items.length - 1
        ? <BsBreadcrumb.Item key={item.url} active>{item.title}</BsBreadcrumb.Item>
        : <BsBreadcrumb.Item key={item.url} linkAs={Link} linkProps={{ to: item.url }}>{item.title}</BsBreadcrumb.Item>
      )
    }
  </BsBreadcrumb>
)

export const breadcrumbJsonLd = (siteUrl: string, items: Crumb[]) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map((item, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: item.title,
    item: absoluteUrl(siteUrl, item.url),
  })),
})

export default Breadcrumb

import type { GatsbyConfig } from "gatsby";
import dotenv from 'dotenv'

dotenv.config({
  path: `.env.${process.env.NODE_ENV}`,
});

const strapiConfig = {
  apiURL: process.env.STRAPI_API_URL,
  accessToken: process.env.STRAPI_TOKEN,
  collectionTypes: ["article", "exposition"],
  // Its components and poster come with the default `populate: "*"` of single types.
  singleTypes: ["notre-exposition"],
};

const config: GatsbyConfig = {
  siteMetadata: {
    title: `Club de l'air Lyon-Bron`,
    description: `Club de maquettisme de la région lyonnaise`,
    siteUrl: `https://clubdelair.fr`
  },
  // More easily incorporate content into your pages through automatic TypeScript type generation and better GraphQL IntelliSense.
  // If you use VSCode you can also use the GraphQL plugin
  // Learn more at: https://gatsby.dev/graphql-typegen
  graphqlTypegen: true,
  plugins: [
    "gatsby-plugin-emotion",
    "gatsby-plugin-image",
    "gatsby-plugin-sharp",
    "gatsby-transformer-remark",
    "gatsby-transformer-sharp",
    {
      resolve: "gatsby-source-filesystem",
      options: {
        name: `images`,
        path: `${__dirname}/resources/images`,
      }
    },
    {
      resolve: "gatsby-source-filesystem",
      options: {
        name: `locale`,
        path: `${__dirname}/locales`,
      }
    },
    // Before the i18next plugin: plugins wrap pages in list order, and the layout must be inside
    // its translation provider.
    "site-layout",
    {
      resolve: "gatsby-plugin-react-i18next",
      options: {
        localeJsonSourceName: `locale`,
        languages: [`fr`, `en`],
        // French pages keep unprefixed URLs.
        defaultLanguage: `fr`,
        siteUrl: `https://clubdelair.fr`,
        // Each URL serves one language: crawlers often render with an English browser locale, and
        // would be sent away from the French pages.
        redirect: false,
        i18nextOptions: {
          // React escapes what it renders.
          interpolation: { escapeValue: false },
          nsSeparator: false,
          returnNull: false,
        },
      }
    },
    {
      resolve: `gatsby-plugin-mdx`,
      options: {
        gatsbyRemarkPlugins: [
          {
            resolve: 'gatsby-remark-images',
            options: {
              maxWidth: 500,
            },
          },
        ],
      },
    },
    {
      resolve: `gatsby-source-strapi`,
      options: strapiConfig,
    },
    {
      resolve: 'gatsby-plugin-react-leaflet',
      options: {
        linkStyles: true // (default: true) Enable/disable loading stylesheets via CDN
      }
    },
    {
      resolve: 'gatsby-plugin-sitemap',
      options: {
        excludes: ['/message_envoye/', '/en/message_envoye/', '/404/', '/404.html', '/en/404/', '/en/404.html', '/dev-404-page/', '/en/dev-404-page/'],
      }
    },
    {
      resolve: 'gatsby-plugin-robots-txt',
      options: {
        // No disallow: /message_envoye/ carries noindex, which crawlers only see if allowed to fetch it.
        policy: [{ userAgent: '*', allow: '/' }],
      }
    },
    {
      resolve: 'gatsby-plugin-manifest',
      options: {
        "icon": "resources/images/favicon.png"
      }
    }
   ]
};

export default config;

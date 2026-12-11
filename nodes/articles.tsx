import { resolve } from 'path';
import type { CreatePagesArgs } from 'gatsby';

// Pages are addressed by the Strapi slug; an entry without one would get a broken URL.
export const requireSlug = (type: string, node: { slug?: string, documentId: string, titre: string }) => {
    if (!node.slug) {
        throw new Error(`Strapi ${type} "${node.titre}" (${node.documentId}) has no slug`);
    }
    return node.slug;
};

import { DOMAINES } from '../src/domaines';

const echelleTag = (echelle: string) => echelle.replace('/', '_');

type Translation = { translatedId: string, titre: string, content: string | null };

// English texts of the entries of `kind`, by documentId. Pages are created once and
// gatsby-plugin-react-i18next copies them for each language, so the context carries both
// versions and templates pick theirs (localizeEntry in src/i18n.ts).
export const fetchTranslations = async (graphql: CreatePagesArgs['graphql'], kind: string) => {
    const result = await graphql<{ allStrapiTranslation: { nodes: Translation[] } }>(`
        query {
            allStrapiTranslation(filter: { kind: { eq: "${kind}" } }) {
                nodes { translatedId titre content }
            }
        }`);
    const translations = new Map((result.data?.allStrapiTranslation.nodes ?? []).map((node) => [node.translatedId, node]));
    return (documentId: string) => {
        const translation = translations.get(documentId);
        return translation ? {titre: translation.titre, content: translation.content} : null;
    };
};

// Path from the gallery root down to a domain and scale, ending on that page; stops early when
// an article lacks one of them, so it never points at a gallery page that was not created.
// Crumbs with a `key` are translated when rendered.
const galleryTrail = (domaineTag?: string, echelle?: string) => {
    const trail: { key?: string, title?: string, url: string }[] = [{key: 'galleries.title', url: '/galeries/'}];
    const domaine = DOMAINES.find(d => d.tag === domaineTag);
    if (!domaine) {
        return trail;
    }
    trail.push({key: `domaines.${domaine.tag}`, url: `/galeries/${domaine.slug}/`});
    if (echelle) {
        trail.push({title: echelle, url: `/galeries/${domaine.slug}/${echelleTag(echelle)}/`});
    }
    return trail;
};

export const createArticles = async ({createPage, graphql}) => {
    const allStrapiArticle: {
        errors?: any;
        data?: { allMdx: { nodes: [] } };
      } = await graphql(`
    query {
        allStrapiArticle {
            nodes {
                titre
                isoDate: date
                documentId
                slug
                auteur
                domaine
                echelle
                couverture {
                    localFile {
                        childImageSharp {
                            resize(width: 1200) {
                                src
                            }
                        }
                    }
                }
                content {
                    data {
                        childMarkdownRemark {
                            rawMarkdownBody
                        }
                    }
                    medias {
                        src
                        localFile {
                            childImageSharp {
                                thumb: gatsbyImageData(
                                    width: 270
                                    height: 270
                                    placeholder: BLURRED
                                )
                                full: gatsbyImageData(
                                    layout: FULL_WIDTH
                                )
                            }
                        }
                        url
                        alternativeText
                    }
                }
            }
        }
    }
    `);

    const postTemplate = resolve(__dirname, '..', 'src/templates/article.tsx');

    const articleNodes = allStrapiArticle.data?.allStrapiArticle.nodes ?? [];
    const translationOf = await fetchTranslations(graphql, 'article');

    articleNodes.forEach(node => {
        const path = `/article/${requireSlug('article', node)}/`;
        const domaine = DOMAINES.find(d => d.tag === node.domaine);
        createPage({
            path: path,
            component: postTemplate,
            context: {
                ...node,
                translation: translationOf(node.documentId),
                domaineOf: domaine?.of,
                breadcrumb: [...galleryTrail(node.domaine, node.echelle), {title: node.titre, url: path}]
            }
        });
    });

    const domaines = await Promise.all(DOMAINES.map(async domaine =>
        { 
            const imageData = await graphql(`
                    query {
                        file(relativePath: { eq: "categories/${domaine.tag}.png" } ) {
                            childImageSharp {
                                gatsbyImageData(
                                    width: 600,
                                    transformOptions: {
                                        fit: INSIDE
                                    },
                                    placeholder: NONE
                                )
                            }
                        }
                    }`
                )

            const scaleTitles: string[] = articleNodes.filter(node => node.domaine === domaine.tag && node.echelle).map(node => node.echelle);
            const echelles = [...new Set(scaleTitles)].sort().map(title => ({
                title,
                tag: echelleTag(title),
                count: scaleTitles.filter(t => t === title).length,
            }));
            
            return { tag: domaine.tag, slug: domaine.slug, echelles: echelles, image: imageData.data.file}
        }
    ))

    createPage({
        path: '/galeries/',
        component: resolve(__dirname, '..', 'src/templates/galeries.tsx'),
        context: { domaines: domaines.map(({tag, slug, image}) => ({tag, slug, image})) }
    });

    for (const domaine of domaines) {
        const echelleCards = await Promise.all(domaine.echelles.map(async echelle => {
            // The template queries its articles itself; domaineTag and echelleTitle are the query's variables.
            const scaleDomaine = {tag: domaine.tag, slug: domaine.slug, echelles: domaine.echelles.map(({title, tag}) => ({title, tag}))};
            createPage({
                path: `/galeries/${domaine.slug}/${echelle.tag}/`,
                component: resolve(__dirname, '..', 'src/templates/categorie.tsx'),
                context: {domaine: scaleDomaine, echelle: {title: echelle.title, tag: echelle.tag}, domaineTag: domaine.tag, echelleTitle: echelle.title, breadcrumb: galleryTrail(domaine.tag, echelle.title)}
            });

            // No dedicated scale artwork exists: the newest model of the scale stands in for it.
            const newest = await graphql(`
                query {
                    allStrapiArticle(filter: {
                        echelle: { eq: "${echelle.title}" },
                        domaine: { eq: "${domaine.tag}" }
                    }, sort: {date: DESC}, limit: 1)
                    {
                        nodes {
                            couverture {
                                localFile {
                                    childImageSharp {
                                        gatsbyImageData(
                                            width: 400
                                            height: 400
                                            placeholder: NONE
                                        )
                                    }
                                }
                            }
                        }
                    }
                }`);
            const image = newest.data.allStrapiArticle.nodes[0]?.couverture[0]?.localFile.childImageSharp.gatsbyImageData;
            return { title: echelle.title, tag: echelle.tag, image, count: echelle.count };
        }));

        createPage({
            path: `/galeries/${domaine.slug}/`,
            component: resolve(__dirname, '..', 'src/templates/domaine.tsx'),
            context: {domaine: {tag: domaine.tag, slug: domaine.slug}, echelles: echelleCards, breadcrumb: galleryTrail(domaine.tag)}
        });
    }

    createPage({
        path: '/',
        component: resolve(__dirname, '..', 'src/templates/index.tsx'),
    });
}

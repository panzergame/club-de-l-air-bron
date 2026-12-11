import { resolve } from 'path';

// Pages are addressed by the Strapi slug; an entry without one would get a broken URL.
export const requireSlug = (type: string, node: { slug?: string, documentId: string, titre: string }) => {
    if (!node.slug) {
        throw new Error(`Strapi ${type} "${node.titre}" (${node.documentId}) has no slug`);
    }
    return node.slug;
};

// `tag` is the Strapi value, `slug` the URL segment, `of` the "maquette d'avion" complement.
export const DOMAINES = [
    {title: 'Avions', tag: 'avion', slug: 'avions', of: "d'avion"},
    {title: 'Blindé', tag: 'blinde', slug: 'blindes', of: 'de blindé'},
    {title: 'Voiture', tag: 'voiture', slug: 'voitures', of: 'de voiture'}
];

const echelleTag = (echelle: string) => echelle.replace('/', '_');

// Path from the gallery root down to a domain and scale, ending on that page; stops early when
// an article lacks one of them, so it never points at a gallery page that was not created.
const galleryTrail = (domaineTag?: string, echelle?: string) => {
    const trail = [{title: 'Galeries', url: '/galeries/'}];
    const domaine = DOMAINES.find(d => d.tag === domaineTag);
    if (!domaine) {
        return trail;
    }
    trail.push({title: domaine.title, url: `/galeries/${domaine.slug}/`});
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
                date(formatString: "D MMMM YYYY",  locale:"fr")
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

    allStrapiArticle.data?.allStrapiArticle.nodes.forEach(node => {
        const path = `/article/${requireSlug('article', node)}/`;
        createPage({
            path: path,
            component: postTemplate, //`${postTemplate}?__contentFilePath=${node.internal.contentFilePath}`,
            context: {
                ...node,
                domaineOf: DOMAINES.find(d => d.tag === node.domaine)?.of,
                domaineTitle: DOMAINES.find(d => d.tag === node.domaine)?.title,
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
                                    transformOptions: {
                                        fit: INSIDE
                                    },
                                    placeholder: NONE
                                )
                            }
                        }
                    }`
                )

            const echellesData = await graphql(`
                query {
                    allStrapiArticle(filter: {
                        domaine: { eq: "${domaine.tag}" }
                    })
                    {
                        distinct(field: { echelle: SELECT } )
                    }
              }`);
            const echelles = echellesData.data?.allStrapiArticle.distinct.map(data => ({ title: data, tag: echelleTag(data) })) 
            
            return { title: domaine.title, tag: domaine.tag, slug: domaine.slug, echelles: echelles, image: imageData.data.file}
        }
    ))

    createPage({
        path: '/galeries/',
        component: resolve(__dirname, '..', 'src/templates/galeries.tsx'),
        context: domaines
      }); 


    for (const domaine of domaines) {
        const echelleCards = [];
        for (const echelle of domaine.echelles) {
            const articlesData = await graphql(`
                query {
                    allStrapiArticle(filter: {
                        echelle: { eq: "${echelle.title}" },
                        domaine: { eq: "${domaine.tag}" }
                    }, sort: {date: DESC})
                    {
                        nodes {
                            documentId
                            slug
                            echelle
                            domaine
                            titre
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
                }`)

            const articles = articlesData.data.allStrapiArticle.nodes.map(data => {
                return { title: data.titre, slug: requireSlug('article', data), image: data.couverture[0].localFile.childImageSharp.gatsbyImageData}
            })

            createPage({
                path: `/galeries/${domaine.slug}/${echelle.tag}/`,
                component: resolve(__dirname, '..', 'src/templates/categorie.tsx'),
                // The template queries its articles itself; these are the query's variables.
                context: {domaine: domaine, echelle: echelle, domaineTag: domaine.tag, echelleTitle: echelle.title, breadcrumb: galleryTrail(domaine.tag, echelle.title)}
              });

            // No dedicated scale artwork exists: the newest model of the scale stands in for it.
            echelleCards.push({ title: echelle.title, tag: echelle.tag, image: articles[0]?.image, count: articles.length });
        }

        createPage({
            path: `/galeries/${domaine.slug}/`,
            component: resolve(__dirname, '..', 'src/templates/domaine.tsx'),
            context: {domaine: {title: domaine.title, slug: domaine.slug}, echelles: echelleCards, breadcrumb: galleryTrail(domaine.tag)}
        });
    }

    const latestStrapiArticle = await graphql(`
    query {
        allStrapiArticle(sort: {date: DESC}, limit: 5) {
            nodes {
                titre
                date
                documentId
                slug
                auteur
                couverture {
                    localFile {
                        childImageSharp {
                            gatsbyImageData(
                                placeholder: NONE
                                transformOptions: {
                                    fit: INSIDE
                                },
                            )
                        }
                    }
                }
            }
        }
    }
    `);

    const latestArticles = latestStrapiArticle.data?.allStrapiArticle.nodes.map(data => {
        return { title: data.titre, auteur: data.auteur, slug: requireSlug('article', data), image: data.couverture[0].localFile.childImageSharp.gatsbyImageData}
    })

    createPage({
        path: '/',
        component: resolve(__dirname, '..', 'src/templates/index.tsx'),
        context: {articles: latestArticles}
    });
}